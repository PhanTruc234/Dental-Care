import { Prisma } from "../../generated/prisma/client.js";
import { AppointmentStatus, Role, StaffStatus } from "../../generated/prisma/enums.js";
import { prisma } from "../../shared/configs/prisma.js";
import { notifyAppointmentByEmail } from "../../shared/services/appointment-email.service.js";
import { AuditAction, writeAudit } from "../../shared/services/audit.service.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../../shared/utils/AppError.js";
import type { RequestContext } from "../../shared/utils/request-context.js";
import {
    findOverlaps, getAvailableSlotsForDentist, isOverlapViolation, validateSlot,
} from "../appointment/appointment.service.js";
import type {
    BookAppointmentBody, CancelMyBody, DentistIdParams,
    MyAppointmentIdParams, MyAppointmentsQuery, SlotsQuery,
} from "./portal.schema.js";

const { PENDING, CONFIRMED, CHECKED_IN, CANCELLED } = AppointmentStatus;
const GENERAL_DURATION = 30;   // khám tổng quát, phòng khám gán dịch vụ sau
const SLOT_STEP = 30;          // đề xuất mốc giờ mỗi 30'
const MAX_ACTIVE = 3;          // tối đa 3 lịch chưa hoàn thành
const CANCEL_CUTOFF_HOURS = 2; // phải huỷ trước giờ hẹn ít nhất 2 giờ
const ACTIVE_STATUSES = [PENDING, CONFIRMED, CHECKED_IN];
const resolvePatientId = async (userId: string) => {
    const p = await prisma.patient.findUnique({
        where: { userId }, select: { patientId: true, deletedAt: true },
    });
    if (!p || p.deletedAt) throw new ForbiddenError("Tài khoản không có hồ sơ bệnh nhân");
    return p.patientId;
};
const resolveIdentity = async (userId: string) => {
    const u = await prisma.user.findUnique({
        where: { userId },
        select: { email: true, emailVerified: true, patient: { select: { patientId: true, deletedAt: true } } },
    });
    if (!u) throw new ForbiddenError("Tài khoản không hợp lệ");
    return {
        patientId: u.patient && !u.patient.deletedAt ? u.patient.patientId : null,
        email: u.emailVerified ? u.email : null,
    };
};

const ownershipOr = (identity: { patientId: string | null; email: string | null }) => {
    const or: Prisma.AppointmentWhereInput[] = [];
    if (identity.patientId) or.push({ patientId: identity.patientId });
    if (identity.email) or.push({ bookerEmail: identity.email });
    return or;
};

const myAppointmentSelect = {
    appointmentId: true, status: true, scheduledAt: true, duration: true,
    note: true, cancelReason: true, createdAt: true,
    dentist: { select: { staffId: true, fullName: true } },
};

const shapeMy = (a: {
    appointmentId: string; status: AppointmentStatus; scheduledAt: Date; duration: number;
    note: string | null; cancelReason: string | null; createdAt: Date;
    dentist: { staffId: string; fullName: string };
}) => ({
    appointmentId: a.appointmentId,
    status: a.status,
    scheduledAt: a.scheduledAt,
    endAt: new Date(a.scheduledAt.getTime() + a.duration * 60_000),
    duration: a.duration,
    dentist: a.dentist,
    note: a.note,
    cancelReason: a.cancelReason,
    createdAt: a.createdAt,
});

export const listBookableDentists = async () => {
    const rows = await prisma.staff.findMany({
        where: { status: StaffStatus.ACTIVE, user: { role: Role.DENTIST, isActive: true, deletedAt: null } },
        select: {
            staffId: true, fullName: true,
            staffSpecialties: { select: { specialty: { select: { specialtyId: true, name: true } } } },
        },
        orderBy: { fullName: "asc" },
    });
    return rows.map((s) => ({
        staffId: s.staffId,
        fullName: s.fullName,
        specialties: s.staffSpecialties.map((x) => x.specialty),
    }));
};

export const getDentistSlots = async ({ dentistId }: DentistIdParams, { date }: SlotsQuery) => {
    return getAvailableSlotsForDentist({
        dentistId,
        date,
        duration: GENERAL_DURATION,
        step: SLOT_STEP,
    });
};

export const listMyAppointments = async (userId: string, { status, upcoming }: MyAppointmentsQuery) => {
    const or = ownershipOr(await resolveIdentity(userId));
    if (or.length === 0) return [];
    const rows = await prisma.appointment.findMany({
        where: {
            OR: or,
            ...(status ? { status } : {}),
            ...(upcoming ? { scheduledAt: { gte: new Date() } } : {}),
        },
        orderBy: { scheduledAt: "desc" },
        take: 100,
        select: myAppointmentSelect,
    });
    return rows.map(shapeMy);
};

export const getMyAppointment = async (userId: string, { appointmentId }: MyAppointmentIdParams) => {
    const or = ownershipOr(await resolveIdentity(userId));
    // Không thuộc về tôi -> 404, không lộ tồn tại.
    const a = or.length
        ? await prisma.appointment.findFirst({ where: { appointmentId, OR: or }, select: myAppointmentSelect })
        : null;
    if (!a) throw new NotFoundError("Không tìm thấy lịch hẹn");
    return shapeMy(a);
};

export const bookAppointment = async (
    userId: string, data: BookAppointmentBody, context: RequestContext = {},
) => {
    const patientId = await resolvePatientId(userId);
    if (data.scheduledAt.getTime() <= Date.now()) {
        throw new BadRequestError("Chỉ đặt được lịch trong tương lai");
    }
    const activeCount = await prisma.appointment.count({
        where: { patientId, status: { in: ACTIVE_STATUSES } },
    });
    if (activeCount >= MAX_ACTIVE) {
        throw new BadRequestError(`Bạn đang có ${activeCount} lịch chưa hoàn thành, tối đa ${MAX_ACTIVE}`);
    }

    // Tái dùng logic validate ca + chống trùng của module appointment.
    const { dentistId, duration, end } = await validateSlot(
        data.scheduleId, data.scheduledAt, undefined, GENERAL_DURATION,
    );

    // Trùng giờ -> báo chung, KHÔNG lộ danh tính bệnh nhân khác (khác cổng lễ tân).
    const overlaps = await findOverlaps(dentistId, data.scheduledAt, end);
    if (overlaps.length) {
        throw new ConflictError("Khung giờ này đã có người đặt, vui lòng chọn giờ khác");
    }

    let appt;
    try {
        appt = await prisma.appointment.create({
            data: {
                patientId, scheduleId: data.scheduleId, dentistId,
                scheduledAt: data.scheduledAt, duration,
                note: data.note,
                serviceId: null,
                createdById: null,
            },
            select: myAppointmentSelect,
        });
    } catch (err) {
        if (isOverlapViolation(err)) {
            throw new ConflictError("Khung giờ vừa có người đặt, vui lòng chọn giờ khác");
        }
        throw err;
    }

    await writeAudit({
        action: AuditAction.APPOINTMENT_CREATED, entity: "Appointment",
        entityId: appt.appointmentId, userId,
        newValue: { patientId, dentistId, scheduledAt: data.scheduledAt, self: true },
        context,
    });
    await notifyAppointmentByEmail(appt.appointmentId, "PENDING");
    return { message: "Đặt lịch thành công, vui lòng chờ phòng khám xác nhận", appointment: shapeMy(appt) };
};

export const cancelMyAppointment = async (
    userId: string, { appointmentId }: MyAppointmentIdParams, body: CancelMyBody, context: RequestContext = {},
) => {
    const or = ownershipOr(await resolveIdentity(userId));
    const appt = or.length
        ? await prisma.appointment.findFirst({
            where: { appointmentId, OR: or },
            select: { appointmentId: true, status: true, scheduledAt: true },
        })
        : null;
    if (!appt) throw new NotFoundError("Không tìm thấy lịch hẹn");
    if (appt.status !== PENDING && appt.status !== CONFIRMED) {
        throw new BadRequestError("Chỉ huỷ được lịch đang chờ hoặc đã xác nhận");
    }
    const hoursUntil = (appt.scheduledAt.getTime() - Date.now()) / 3_600_000;
    if (hoursUntil < CANCEL_CUTOFF_HOURS) {
        throw new BadRequestError(`Phải huỷ trước giờ hẹn ít nhất ${CANCEL_CUTOFF_HOURS} giờ`);
    }

    const updated = await prisma.appointment.update({
        where: { appointmentId },
        data: {
            status: CANCELLED,
            cancelledAt: new Date(),
            cancelReason: body.cancelReason ?? "Bệnh nhân tự huỷ",
        },
        select: myAppointmentSelect,
    });

    await writeAudit({
        action: AuditAction.APPOINTMENT_CANCELLED, entity: "Appointment",
        entityId: appointmentId, userId,
        oldValue: { status: appt.status }, newValue: { status: CANCELLED, self: true },
        context,
    });
    return { message: "Đã huỷ lịch hẹn", appointment: shapeMy(updated) };
};

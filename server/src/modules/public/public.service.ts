import { AppointmentStatus, Relationship } from "../../generated/prisma/enums.js";
import { prisma } from "../../shared/configs/prisma.js";
import { AuditAction, writeAudit } from "../../shared/services/audit.service.js";
import { BadRequestError, ConflictError } from "../../shared/utils/AppError.js";
import { nextPatientCode } from "../../shared/utils/patient-code.js";
import type { RequestContext } from "../../shared/utils/request-context.js";
import { normalizeName } from "../../shared/utils/text.js";
import { withUniqueCodeRetry } from "../../shared/utils/unique-code.js";
import {
    findOverlaps, getAvailableSlots, isOverlapViolation, validateSlot,
} from "../appointment/appointment.service.js";
import { listBookableDentists } from "../portal/portal.service.js";
import type { GuestBookingBody } from "./public.schema.js";
import type { DentistIdParams, SlotsQuery } from "../portal/portal.schema.js";
import { createPatientRecord } from "../patient/patient.service.js";

const { PENDING, CONFIRMED, CHECKED_IN } = AppointmentStatus;
const GENERAL_DURATION = 30;
const SLOT_STEP = 30;
const GUEST_MAX_ACTIVE = 3;
const ACTIVE_STATUSES = [PENDING, CONFIRMED, CHECKED_IN];

const guestSelect = {
    appointmentId: true, status: true, scheduledAt: true, duration: true,
    note: true, createdAt: true,
    dentist: { select: { staffId: true, fullName: true } },
};

const shapeGuest = (a: {
    appointmentId: string; status: AppointmentStatus; scheduledAt: Date; duration: number;
    note: string | null; createdAt: Date; dentist: { staffId: string; fullName: string };
}) => ({
    appointmentId: a.appointmentId,
    status: a.status,
    scheduledAt: a.scheduledAt,
    endAt: new Date(a.scheduledAt.getTime() + a.duration * 60_000),
    duration: a.duration,
    dentist: a.dentist,
    note: a.note,
    createdAt: a.createdAt,
});
export const publicDentists = () => listBookableDentists();
export const publicSlots = ({ dentistId }: DentistIdParams, { date }: SlotsQuery) =>
    getAvailableSlots({ dentistId, date, duration: GENERAL_DURATION, step: SLOT_STEP });

export const createGuestBooking = async (data: GuestBookingBody, context: RequestContext = {}) => {
    if (data.scheduledAt.getTime() <= Date.now()) {
        throw new BadRequestError("Chỉ đặt được lịch trong tương lai");
    }
    const activeByPhone = await prisma.appointment.count({
        where: { bookerPhone: data.bookerPhone, status: { in: ACTIVE_STATUSES } },
    });
    if (activeByPhone >= GUEST_MAX_ACTIVE) {
        throw new BadRequestError(`Số điện thoại này đang có ${activeByPhone} lịch chờ, tối đa ${GUEST_MAX_ACTIVE}`);
    }

    const { dentistId, duration, end } = await validateSlot(
        data.scheduleId, data.scheduledAt, undefined, GENERAL_DURATION,
    );

    const overlaps = await findOverlaps(dentistId, data.scheduledAt, end);
    if (overlaps.length) {
        throw new ConflictError("Khung giờ này đã có người đặt, vui lòng chọn giờ khác");
    }
    let appt;
    try {
        appt = await withUniqueCodeRetry(
            "patient_code", "Không tạo được mã bệnh nhân, vui lòng thử lại",
            () => prisma.$transaction(async (tx) => {
                const patient = await createPatientRecord(tx, {
                    fullName: data.patientName,
                    phone: data.patientPhone,
                    dob: data.dob,
                    gender: data.gender
                });
                return tx.appointment.create({
                    data: {
                        patientId: patient.patientId, scheduleId: data.scheduleId, dentistId,
                        scheduledAt: data.scheduledAt, duration, note: data.note,
                        serviceId: null, createdById: null,
                        bookerName: data.bookerName ?? data.patientName, bookerPhone: data.bookerPhone ?? data.patientPhone,
                        bookerEmail: data.bookerEmail ?? data.patientEmail, relationship: data.relationship,
                    },
                    select: guestSelect,
                });
            }),
        );
    } catch (err) {
        if (isOverlapViolation(err)) {
            throw new ConflictError("Khung giờ vừa có người đặt, vui lòng chọn giờ khác");
        }
        throw err;
    }
    await writeAudit({
        action: AuditAction.APPOINTMENT_CREATED, entity: "Appointment",
        entityId: appt.appointmentId, userId: null,
        newValue: { guest: true, bookerEmail: data.bookerEmail, dentistId, scheduledAt: data.scheduledAt },
        context,
    });

    return {
        message: "Đặt lịch thành công. Phòng khám sẽ gọi xác nhận. Đăng ký tài khoản bằng email này để xem lại lịch của bạn.",
        appointment: shapeGuest(appt),
    };
};

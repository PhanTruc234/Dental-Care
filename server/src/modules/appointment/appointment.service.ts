import { Prisma } from "@/generated/prisma/client.js";
import { AppointmentStatus, Role } from "@/generated/prisma/enums.js";
import { prisma } from "@/shared/configs/prisma.js";
import { notifyAppointmentByEmail } from "@/shared/services/appointment-email.service.js";
import { AuditAction, writeAudit } from "@/shared/services/audit.service.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "@/shared/utils/AppError.js";
import { paginate, skipTake } from "@/shared/utils/paginate.js";
import type { RequestContext } from "@/shared/utils/request-context.js";
import type {
    AppointmentIdParams, AvailableSlotsQuery, CancelBody, CreateAppointmentBody,
    ListAppointmentsQuery, RescheduleBody,
} from "./appointment.schema.js";

const { PENDING, CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED, NO_SHOW } = AppointmentStatus;
const ALLOWED: Record<AppointmentStatus, AppointmentStatus[]> = {
    [PENDING]: [CONFIRMED, CANCELLED, NO_SHOW],
    [CONFIRMED]: [CHECKED_IN, CANCELLED, NO_SHOW],
    [CHECKED_IN]: [COMPLETED, CANCELLED],
    [COMPLETED]: [],
    [CANCELLED]: [],
    [NO_SHOW]: [],
};

export const select = {
    appointmentId: true,
    status: true,
    scheduleId: true,
    scheduledAt: true,
    duration: true,
    note: true,
    cancelReason: true,
    checkedInAt: true,
    completedAt: true,
    cancelledAt: true,
    createdAt: true,
    bookerName: true,
    bookerPhone: true,
    bookerEmail: true,
    relationship: true,
    patient: {
        select: {
            patientId: true,
            patientCode: true,
            fullName: true,
            phone: true
        }
    },
    dentist: {
        select: {
            staffId: true,
            fullName: true
        }
    },
    service: {
        select: {
            serviceId: true,
            name: true
        }
    },
    treatmentRecord: {
        select: {
            treatmentRecordId: true
        }
    },
} satisfies Prisma.AppointmentSelect;

type Row = Prisma.AppointmentGetPayload<{ select: typeof select }>;

export const shape = (a: Row) => ({
    appointmentId: a.appointmentId,
    status: a.status,
    scheduleId: a.scheduleId,
    scheduledAt: a.scheduledAt,
    duration: a.duration,
    endAt: new Date(a.scheduledAt.getTime() + a.duration * 60_000),
    patient: a.patient,
    dentist: a.dentist,
    service: a.service,
    hasTreatmentRecord: a.treatmentRecord !== null,
    booker: (a.bookerName || a.bookerPhone || a.bookerEmail || a.relationship)
        ? {
            name: a.bookerName,
            phone: a.bookerPhone,
            email: a.bookerEmail,
            relationship: a.relationship
        }
        : null,
    note: a.note,
    cancelReason: a.cancelReason,
    checkedInAt: a.checkedInAt,
    completedAt: a.completedAt,
    cancelledAt: a.cancelledAt,
    createdAt: a.createdAt,
});
const resolveStaffId = async (userId: string) => {
    const s = await prisma.staff.findUnique({
        where: {
            userId
        },
        select: {
            staffId: true
        }
    });
    return s?.staffId ?? null;
};
const resolveDentistScope = async (actorId: string, role: Role, requestedDentistId?: string) => {
    if (role !== Role.DENTIST) {
        return requestedDentistId;
    }
    const staffId = await resolveStaffId(actorId);
    if (!staffId) {
        throw new ForbiddenError("Tài khoản bác sĩ chưa có hồ sơ nhân viên");
    }
    return staffId;
};
export const isOverlapViolation = (err: unknown) => {
    const e = err as { code?: string; message?: string; meta?: { code?: string } };
    const text = `${e?.code ?? ""} ${e?.meta?.code ?? ""} ${e?.message ?? ""}`;
    return text.includes("23P01") || text.includes("appointments_no_overlap");
};
export const findOverlaps = async (dentistId: string, start: Date, end: Date, excludeId?: string) => {
    const active = await prisma.appointment.findMany({
        where: {
            dentistId,
            status: { notIn: [CANCELLED, NO_SHOW] },
            scheduledAt: { lt: end },
            ...(excludeId ? {
                appointmentId: {
                    not: excludeId
                }
            } : {}),
        },
        select: {
            appointmentId: true,
            scheduledAt: true,
            duration: true,
            patient: {
                select: {
                    fullName: true
                }
            },
        },
    });
    return active
        .filter((a) => new Date(a.scheduledAt.getTime() + a.duration * 60_000) > start)
        .map((a) => ({ appointmentId: a.appointmentId, scheduledAt: a.scheduledAt, patientName: a.patient.fullName }));
};
export const validateSlot = async (scheduleId: string, scheduledAt: Date, serviceId: string | undefined, fallbackDuration: number) => {
    if (scheduledAt.getTime() <= Date.now()) {
        throw new BadRequestError("Chỉ có thể chọn khung giờ trong tương lai");
    }
    const schedule = await prisma.staffSchedule.findUnique({
        where: { scheduleId },
        select: {
            staffId: true,
            startTime: true,
            endTime: true,
            isWorking: true,
            staff: {
                select: {
                    user: {
                        select: {
                            role: true
                        }
                    }
                }
            },
        },
    });
    if (!schedule) throw new BadRequestError("Ca làm việc không tồn tại");
    if (!schedule.isWorking) throw new BadRequestError("Ca này đã được đánh dấu nghỉ");
    if (schedule.staff.user.role !== Role.DENTIST) throw new BadRequestError("Ca này không phải của bác sĩ");

    let duration = fallbackDuration;
    if (serviceId) {
        const svc = await prisma.service.findUnique({
            where: {
                serviceId
            },
            select: {
                duration: true,
                isActive: true
            }
        });
        if (!svc) throw new BadRequestError("Dịch vụ không tồn tại");
        if (!svc.isActive) throw new BadRequestError("Dịch vụ đã ngừng cung cấp");
        duration = svc.duration;
    }

    const end = new Date(scheduledAt.getTime() + duration * 60_000);
    if (scheduledAt < schedule.startTime || end > schedule.endTime) {
        throw new BadRequestError("Thời gian hẹn nằm ngoài ca làm việc của bác sĩ");
    }
    return { dentistId: schedule.staffId, duration, end };
};

export const createAppointment = async (
    actorId: string, data: CreateAppointmentBody, context: RequestContext = {},
) => {
    const patient = await prisma.patient.findFirst({
        where: {
            patientId: data.patientId,
            deletedAt: null
        },
        select: {
            patientId: true
        },
    });
    if (!patient) throw new BadRequestError("Bệnh nhân không tồn tại");

    const { dentistId, duration, end } = await validateSlot(data.scheduleId, data.scheduledAt, data.serviceId, data.duration ?? 30);

    const overlaps = await findOverlaps(dentistId, data.scheduledAt, end);
    if (overlaps.length) {
        throw new ConflictError("Bác sĩ đã có lịch hẹn trùng khung giờ này", {
            reason: "OVERLAP", candidates: overlaps,
        });
    }

    const createdById = await resolveStaffId(actorId);

    let appt: Row;
    try {
        appt = await prisma.appointment.create({
            data: {
                patientId: data.patientId,
                scheduleId: data.scheduleId,
                dentistId,
                serviceId: data.serviceId ?? null,
                scheduledAt: data.scheduledAt,
                duration,
                note: data.note,
                createdById,
                bookerName: data.bookerName,
                bookerPhone: data.bookerPhone,
                bookerEmail: data.bookerEmail,
                relationship: data.relationship,
            },
            select,
        });
    } catch (err) {
        if (isOverlapViolation(err)) {
            throw new ConflictError("Khung giờ vừa có người đặt, vui lòng chọn giờ khác");
        }
        throw err;
    }

    await writeAudit({
        action: AuditAction.APPOINTMENT_CREATED,
        entity: "Appointment",
        entityId: appt.appointmentId,
        userId: actorId,
        newValue: {
            patientId: data.patientId,
            dentistId,
            scheduledAt: data.scheduledAt,
            serviceId: data.serviceId ?? null
        },
        context,
    });
    await notifyAppointmentByEmail(appt.appointmentId, "PENDING");
    return { message: "Đặt lịch thành công", appointment: shape(appt) };
};

export const listAppointments = async (actorId: string, role: Role, { page, limit, dentistId: requestedDentistId, patientId, status, from, to, }: ListAppointmentsQuery,
) => {
    const dentistId = await resolveDentistScope(actorId, role, requestedDentistId);
    const scheduledAt: Prisma.DateTimeFilter = {};
    if (from) scheduledAt.gte = new Date(`${from}T00:00:00Z`);
    if (to) scheduledAt.lt = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000);

    const where: Prisma.AppointmentWhereInput = {
        ...(dentistId ? { dentistId } : {}),
        ...(patientId ? { patientId } : {}),
        ...(status ? { status } : {}),
        ...(from || to ? { scheduledAt } : {}),
    };

    const [rows, total] = await Promise.all([
        prisma.appointment.findMany({
            where,
            ...skipTake(page, limit),
            orderBy: {
                scheduledAt: "asc"
            },
            select
        }),
        prisma.appointment.count({ where }),
    ]);
    return paginate(rows.map(shape), total, page, limit);
};

export const getAppointment = async (actorId: string, role: Role, { appointmentId }: AppointmentIdParams) => {
    const dentistId = await resolveDentistScope(actorId, role);
    const a = await prisma.appointment.findFirst({
        where: {
            appointmentId,
            ...(dentistId ? { dentistId } : {}),
        },
        select,
    });
    if (!a) {
        throw new NotFoundError("Không tìm thấy lịch hẹn");
    }
    return shape(a);
};
export const getAvailableSlotsForDentist = async ({ dentistId, date, duration, step }: AvailableSlotsQuery) => {
    const workDate = new Date(`${date}T00:00:00Z`);
    const schedules = await prisma.staffSchedule.findMany({
        where: {
            staffId: dentistId,
            workDate,
            isWorking: true
        },
        select: {
            scheduleId: true,
            shift: true,
            startTime: true,
            endTime: true
        },
        orderBy: { startTime: "asc" },
    });
    if (schedules.length === 0) return [];
    const dayStart = schedules[0].startTime;
    const dayEnd = schedules.reduce((m, s) => (s.endTime > m ? s.endTime : m), schedules[0].endTime);

    const busy = await prisma.appointment.findMany({
        where: {
            dentistId,
            status: {
                notIn: [CANCELLED, NO_SHOW]
            },
            scheduledAt: {
                gte: dayStart,
                lt: dayEnd
            },
        },
        select: { scheduledAt: true, duration: true },
    });
    const busyIntervals = busy.map((b) => ({
        start: b.scheduledAt.getTime(),
        end: b.scheduledAt.getTime() + b.duration * 60_000,
    }));

    const stepMs = step * 60_000;
    const durMs = duration * 60_000;
    const now = Date.now();
    const slots: {
        scheduleId: string;
        shift: (typeof schedules)[number]["shift"];
        start: Date;
        end: Date
    }[] = [];

    for (const sch of schedules) {
        const shiftEnd = sch.endTime.getTime();
        for (let t = sch.startTime.getTime(); t + durMs <= shiftEnd; t += stepMs) {
            if (t <= now) continue;
            const slotEnd = t + durMs;
            const overlaps = busyIntervals.some((b) => b.start < slotEnd && b.end > t);
            if (!overlaps) {
                slots.push({
                    scheduleId: sch.scheduleId,
                    shift: sch.shift,
                    start: new Date(t),
                    end: new Date(slotEnd)
                });
            }
        }
    }
    return slots;
};

export const getAvailableSlots = async (
    actorId: string,
    role: Role,
    query: AvailableSlotsQuery,
) => {
    const dentistId = await resolveDentistScope(actorId, role, query.dentistId);
    if (!dentistId) throw new BadRequestError("Thiếu dentistId");
    return getAvailableSlotsForDentist({ ...query, dentistId });
};

const transition = async (actorId: string, appointmentId: string, to: AppointmentStatus, action: AuditAction, extra: Prisma.AppointmentUpdateInput, context: RequestContext) => {
    const current = await prisma.appointment.findUnique({
        where: {
            appointmentId
        },
        select: {
            appointmentId: true,
            status: true,
            scheduledAt: true,
        },
    });
    if (!current) throw new NotFoundError("Không tìm thấy lịch hẹn");
    if (!ALLOWED[current.status].includes(to)) {
        throw new BadRequestError(`Không thể chuyển lịch hẹn từ ${current.status} sang ${to}`);
    }
    const checkInTime = new Date(current.scheduledAt).getTime() - 60 * 60 * 1000;
    if (to === CHECKED_IN && Date.now() < checkInTime) {
        throw new BadRequestError("Chưa đến giờ nhận khách");
    }
    if (to === CANCELLED && Date.now() >= checkInTime) {
        throw new BadRequestError("Khách đã đến khám, không thể huỷ lịch");
    }
    if (to === NO_SHOW && Date.now() >= checkInTime) {
        throw new BadRequestError("Khách đã đến khám, không thể chuyển thành không đến");
    }
    const updated = await prisma.appointment.update({
        where: {
            appointmentId
        },
        data: {
            status: to,
            ...extra
        },
        select,
    });
    await writeAudit({
        action,
        entity: "Appointment",
        entityId: appointmentId,
        userId: actorId,
        oldValue: {
            status: current.status
        },
        newValue: {
            status: to
        },
        context,
    });
    return updated;
};

export const confirmAppointment = async (
    actorId: string, p: AppointmentIdParams, ctx: RequestContext = {},
) => {
    const appointment = await transition(
        actorId, p.appointmentId, CONFIRMED, AuditAction.APPOINTMENT_CONFIRMED, {}, ctx,
    );
    await notifyAppointmentByEmail(appointment.appointmentId, "CONFIRMED");
    return { message: "Đã xác nhận lịch hẹn", appointment: shape(appointment) };
};

export const checkInAppointment = async (actorId: string, p: AppointmentIdParams, ctx: RequestContext = {}) =>
({
    message: "Đã check-in",
    appointment: shape(await transition(actorId, p.appointmentId, CHECKED_IN, AuditAction.APPOINTMENT_CHECKED_IN, { checkedInAt: new Date() }, ctx))
});

export const completeAppointment = async (actorId: string, p: AppointmentIdParams, ctx: RequestContext = {}) =>
({
    message: "Đã hoàn thành",
    appointment: shape(await transition(actorId, p.appointmentId, COMPLETED, AuditAction.APPOINTMENT_COMPLETED, { completedAt: new Date() }, ctx))
});

export const noShowAppointment = async (actorId: string, p: AppointmentIdParams, ctx: RequestContext = {}) =>
({
    message: "Đã đánh dấu không đến",
    appointment: shape(await transition(actorId, p.appointmentId, NO_SHOW, AuditAction.APPOINTMENT_NO_SHOW, {}, ctx))
});

export const cancelAppointment = async (actorId: string, p: AppointmentIdParams, body: CancelBody, ctx: RequestContext = {},) => {
    const staffId = await resolveStaffId(actorId);
    const a = await transition(actorId, p.appointmentId, CANCELLED, AuditAction.APPOINTMENT_CANCELLED, {
        cancelledAt: new Date(),
        cancelReason: body.cancelReason,
        ...(staffId ? {
            cancelledBy: {
                connect: {
                    staffId
                }
            }
        } : {}),
    }, ctx);
    return { message: "Đã huỷ lịch hẹn", appointment: shape(a) };
};

export const rescheduleAppointment = async (actorId: string, p: AppointmentIdParams, data: RescheduleBody, ctx: RequestContext = {}) => {
    const current = await prisma.appointment.findUnique({
        where: {
            appointmentId: p.appointmentId
        },
        select: {
            appointmentId: true,
            status: true,
            serviceId: true,
            duration: true,
            scheduledAt: true
        },
    });
    if (!current) throw new NotFoundError("Không tìm thấy lịch hẹn");
    if (current.status !== PENDING && current.status !== CONFIRMED) {
        throw new BadRequestError("Chỉ đổi lịch khi đang chờ hoặc đã xác nhận");
    }
    const { dentistId, end } = await validateSlot(
        data.scheduleId, data.scheduledAt, current.serviceId ?? undefined, current.duration,
    );
    const overlaps = await findOverlaps(dentistId, data.scheduledAt, end, p.appointmentId);
    if (overlaps.length) {
        throw new ConflictError("Bác sĩ đã có lịch hẹn trùng khung giờ này", { reason: "OVERLAP", candidates: overlaps });
    }
    const rescheduleDeadline = new Date(current.scheduledAt).getTime() - 60 * 60 * 1000;

    if (Date.now() >= rescheduleDeadline) {
        throw new BadRequestError("Đã đến giờ khám, không thể đổi lịch");
    }
    let updated: Row;
    try {
        updated = await prisma.appointment.update({
            where: {
                appointmentId: p.appointmentId
            },
            data: {
                scheduleId: data.scheduleId,
                dentistId,
                scheduledAt: data.scheduledAt,
                reminderClaimedAt: null,
                reminderSentAt: null,
            },
            select,
        });
    } catch (err) {
        if (isOverlapViolation(err)) throw new ConflictError("Khung giờ vừa có người đặt, vui lòng chọn giờ khác");
        throw err;
    }

    await writeAudit({
        action: AuditAction.APPOINTMENT_RESCHEDULED,
        entity: "Appointment",
        entityId: p.appointmentId,
        userId: actorId,
        newValue: {
            scheduleId: data.scheduleId,
            scheduledAt: data.scheduledAt
        },
        context: ctx,
    });
    return { message: "Đã đổi lịch hẹn", appointment: shape(updated) };
};

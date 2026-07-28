import { AppointmentStatus, Relationship, Shift } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";

const phone = z.string().trim().regex(/^0\d{9}$/, "Số điện thoại không hợp lệ");
const isoDate = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Ngày không hợp lệ");

export const AppointmentIdParams = z.object({
    appointmentId: z.string().uuid("appointmentId không hợp lệ"),
}).openapi("AppointmentIdParams");

export const CreateAppointmentBody = z.object({
    patientId: z.string().uuid("patientId không hợp lệ"),
    scheduleId: z.string().uuid("scheduleId không hợp lệ"), // ca của bác sĩ; dentistId suy ra từ đây
    scheduledAt: z.coerce.date().openapi({ example: "2026-07-28T09:00:00+07:00" }),
    serviceId: z.string().uuid().optional(),
    duration: z.number().int().positive().max(480).optional(), // chỉ dùng khi KHÔNG có service
    note: z.string().trim().max(500).optional(),
    bookerName: z.string().trim().min(2).max(200).optional(),
    bookerPhone: phone.optional(),
    bookerEmail: z.string().trim().toLowerCase().email().max(255).optional(),
    relationship: z.nativeEnum(Relationship).optional(),
}).refine((v) => !v.bookerName || !!v.relationship, {
    message: "Có người đặt hộ thì phải chọn quan hệ", path: ["relationship"],
}).openapi("CreateAppointmentBody");

export const RescheduleBody = z.object({
    scheduleId: z.string().uuid(),
    scheduledAt: z.coerce.date(),
}).openapi("RescheduleBody");

export const CancelBody = z.object({
    cancelReason: z.string().trim().min(2, "Cần lý do huỷ").max(300),
}).openapi("CancelBody");

export const ListAppointmentsQuery = PaginationQuery.extend({
    dentistId: z.string().uuid().optional(),
    patientId: z.string().uuid().optional(),
    status: z.nativeEnum(AppointmentStatus).optional(),
    from: isoDate.optional(),
    to: isoDate.optional(),
}).refine((v) => !(v.from && v.to) || v.from <= v.to, { message: "from phải <= to", path: ["from"] })
    .openapi("ListAppointmentsQuery");

// Tìm khung giờ trống của một bác sĩ trong một ngày cho lịch hẹn dài `duration` phút.
export const AvailableSlotsQuery = z.object({
    dentistId: z.string().uuid("dentistId không hợp lệ"),
    date: isoDate,
    duration: z.coerce.number().int().positive().max(480).default(30),
    // bước nhảy giữa các mốc giờ đề xuất (phút)
    step: z.coerce.number().int().min(5).max(120).default(15),
}).openapi("AvailableSlotsQuery");

const SlotItem = z.object({
    scheduleId: z.string().uuid(),
    shift: z.nativeEnum(Shift),
    start: z.date(),
    end: z.date(),
}).openapi("SlotItem");

export const AvailableSlotsResponse = envelope(z.array(SlotItem), "AvailableSlotsResponse");
export type AvailableSlotsQuery = z.infer<typeof AvailableSlotsQuery>;

const AppointmentItem = z.object({
    appointmentId: z.string().uuid(),
    status: z.nativeEnum(AppointmentStatus),
    scheduleId: z.string().uuid(),
    scheduledAt: z.date(),
    duration: z.number(),
    endAt: z.date(), // = scheduledAt + duration, tính ở service
    patient: z.object({
        patientId: z.string().uuid(), patientCode: z.string(),
        fullName: z.string(), phone: z.string().nullable(),
    }),
    dentist: z.object({ staffId: z.string().uuid(), fullName: z.string() }),
    service: z.object({ serviceId: z.string().uuid(), name: z.string() }).nullable(),
    hasTreatmentRecord: z.boolean(),
    booker: z.object({
        name: z.string().nullable(), phone: z.string().nullable(),
        email: z.string().nullable(), relationship: z.nativeEnum(Relationship).nullable(),
    }).nullable(),
    note: z.string().nullable(),
    cancelReason: z.string().nullable(),
    checkedInAt: z.date().nullable(),
    completedAt: z.date().nullable(),
    cancelledAt: z.date().nullable(),
    createdAt: z.date(),
}).openapi("AppointmentItem");

export const AppointmentListResponse = pagedEnvelope(AppointmentItem, "AppointmentListResponse");
export const AppointmentResponse = envelope(AppointmentItem, "AppointmentResponse");

export type AppointmentIdParams = z.infer<typeof AppointmentIdParams>;
export type CreateAppointmentBody = z.infer<typeof CreateAppointmentBody>;
export type RescheduleBody = z.infer<typeof RescheduleBody>;
export type CancelBody = z.infer<typeof CancelBody>;
export type ListAppointmentsQuery = z.infer<typeof ListAppointmentsQuery>;

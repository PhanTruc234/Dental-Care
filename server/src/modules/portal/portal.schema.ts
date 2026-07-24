import { AppointmentStatus, Shift } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";

const isoDate = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Ngày không hợp lệ");

export const DentistIdParams = z.object({
    dentistId: z.string().uuid("dentistId không hợp lệ"),
}).openapi("PortalDentistIdParams");

export const SlotsQuery = z.object({
    date: isoDate,
}).openapi("PortalSlotsQuery");

export const MyAppointmentIdParams = z.object({
    appointmentId: z.string().uuid("appointmentId không hợp lệ"),
}).openapi("MyAppointmentIdParams");

// Bệnh nhân đặt khám tổng quát: chọn slot (scheduleId + giờ) + mô tả triệu chứng.
// Không chọn dịch vụ - phòng khám gán khi khám.
export const BookAppointmentBody = z.object({
    scheduleId: z.string().uuid("scheduleId không hợp lệ"),
    scheduledAt: z.coerce.date().openapi({ example: "2026-08-20T09:00:00+07:00" }),
    note: z.string().trim().max(500).optional().openapi({ description: "Triệu chứng / lý do khám" }),
}).openapi("BookAppointmentBody");

export const CancelMyBody = z.object({
    cancelReason: z.string().trim().max(300).optional(),
}).openapi("CancelMyBody");

export const MyAppointmentsQuery = z.object({
    status: z.nativeEnum(AppointmentStatus).optional(),
    upcoming: z.enum(["true", "false"]).transform((v) => v === "true").optional()
        .openapi({ description: "true = chỉ lịch sắp tới" }),
}).openapi("MyAppointmentsQuery");

const DentistItem = z.object({
    staffId: z.string().uuid(),
    fullName: z.string(),
    specialties: z.array(z.object({ specialtyId: z.string().uuid(), name: z.string() })),
}).openapi("PortalDentistItem");

const SlotItem = z.object({
    scheduleId: z.string().uuid(),
    shift: z.nativeEnum(Shift),
    start: z.date(),
    end: z.date(),
}).openapi("PortalSlotItem");

const MyAppointmentItem = z.object({
    appointmentId: z.string().uuid(),
    status: z.nativeEnum(AppointmentStatus),
    scheduledAt: z.date(),
    endAt: z.date(),
    duration: z.number(),
    dentist: z.object({ staffId: z.string().uuid(), fullName: z.string() }),
    note: z.string().nullable(),
    cancelReason: z.string().nullable(),
    createdAt: z.date(),
}).openapi("MyAppointmentItem");

export const DentistsResponse = envelope(z.array(DentistItem), "PortalDentistsResponse");
export const SlotsResponse = envelope(z.array(SlotItem), "PortalSlotsResponse");
export const MyAppointmentsResponse = envelope(z.array(MyAppointmentItem), "MyAppointmentsResponse");
export const MyAppointmentResponse = envelope(MyAppointmentItem, "MyAppointmentResponse");

export type DentistIdParams = z.infer<typeof DentistIdParams>;
export type SlotsQuery = z.infer<typeof SlotsQuery>;
export type MyAppointmentIdParams = z.infer<typeof MyAppointmentIdParams>;
export type BookAppointmentBody = z.infer<typeof BookAppointmentBody>;
export type CancelMyBody = z.infer<typeof CancelMyBody>;
export type MyAppointmentsQuery = z.infer<typeof MyAppointmentsQuery>;

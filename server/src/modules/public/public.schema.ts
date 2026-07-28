import { AppointmentStatus, Gender, Relationship } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
export const GuestBookingBody = z.object({
    patientName: z.string().trim().min(2, "Tên tối thiểu 2 ký tự").max(200)
        .openapi({ example: "Nguyễn Văn B" }),
    patientPhone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại không hợp lệ").optional().openapi({ example: "0912345678" }),
    patientEmail: z.string().trim().toLowerCase().email("Email không hợp lệ").max(255).optional().openapi({ example: "khach@gmail.com" }),
    dob: z.coerce.date().openapi({ example: "2026-08-20T09:00:00+07:00" }),
    gender: z.nativeEnum(Gender),
    bookerName: z.string().trim().min(2, "Tên tối thiểu 2 ký tự").max(200).optional()
        .openapi({ example: "Nguyễn Văn A" }),
    bookerPhone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại không hợp lệ").optional()
        .openapi({ example: "0912345678" }),
    bookerEmail: z.string().trim().toLowerCase().email("Email không hợp lệ").max(255).optional()
        .openapi({ example: "khach@gmail.com" }),
    relationship: z.nativeEnum(Relationship).default(Relationship.SELF),
    scheduleId: z.string().uuid("scheduleId không hợp lệ"),
    scheduledAt: z.coerce.date().openapi({ example: "2026-08-20T09:00:00+07:00" }),
    note: z.string().trim().max(500).optional().openapi({ description: "Triệu chứng / lý do khám" }),
}).superRefine((data, ctx) => {
    if (data.relationship !== Relationship.SELF) {
        if (!data.bookerName) {
            ctx.addIssue({
                code: "custom",
                path: ["bookerName"],
                message: "Vui lòng nhập tên người đặt.",
            });
        }

        if (!data.bookerPhone) {
            ctx.addIssue({
                code: "custom",
                path: ["bookerPhone"],
                message: "Vui lòng nhập số điện thoại người đặt.",
            });
        }

        if (!data.bookerEmail) {
            ctx.addIssue({
                code: "custom",
                path: ["bookerEmail"],
                message: "Vui lòng nhập email người đặt.",
            });
        }
    } else {
        if (!data.patientPhone) {
            ctx.addIssue({
                code: "custom",
                path: ["patientPhone"],
                message: "Vui lòng nhập số điện thoại."
            })
        }
        if (!data.patientEmail) {
            ctx.addIssue({
                code: "custom",
                path: ["patientEmail"],
                message: "Vui lòng nhập email"
            })
        }
    }
}).openapi("GuestBookingBody");

const GuestAppointmentItem = z.object({
    appointmentId: z.string().uuid(),
    status: z.nativeEnum(AppointmentStatus),
    scheduledAt: z.date(),
    endAt: z.date(),
    duration: z.number(),
    dentist: z.object({ staffId: z.string().uuid(), fullName: z.string() }),
    note: z.string().nullable(),
    createdAt: z.date(),
}).openapi("GuestAppointmentItem");

export const GuestBookingResponse = envelope(GuestAppointmentItem, "GuestBookingResponse");

export type GuestBookingBody = z.infer<typeof GuestBookingBody>;

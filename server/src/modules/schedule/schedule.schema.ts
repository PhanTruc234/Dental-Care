import { Shift } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";

const MAX_RANGE_DAYS = 92;
export enum ScheduleMode {
    SHIFT = "SHIFT",
    CUSTOM = "CUSTOM",
}
const workDate = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Ngày không hợp lệ");

export const ScheduleIdParams = z.object({
    scheduleId: z.string().uuid("scheduleId không hợp lệ"),
}).openapi("ScheduleIdParams");

export const CreateScheduleBody = z.object({
    staffId: z.string().uuid("staffId không hợp lệ"),
    workDate: workDate.openapi({ example: "2026-07-28" }),
    shift: z.nativeEnum(Shift).openapi({ example: "MORNING" }),
    mode: z.nativeEnum(ScheduleMode).default(ScheduleMode.SHIFT).openapi({
        example: "SHIFT",
    }),
    startTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "startTime phải có dạng HH:mm")
        .optional()
        .openapi({
            example: "08:30",
        }),
    endTime: z
        .string()
        .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "endTime phải có dạng HH:mm")
        .optional()
        .openapi({
            example: "11:30",
        }),

    isWorking: z.boolean().default(true),
    note: z.string().trim().max(300).optional(),
}).superRefine((data, ctx) => {
    if (data.mode === ScheduleMode.CUSTOM) {
        if (!data.startTime) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["startTime"],
                message: "Vui lòng nhập giờ bắt đầu",
            });
        }

        if (!data.endTime) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["endTime"],
                message: "Vui lòng nhập giờ kết thúc",
            });
        }

        if (data.startTime && data.endTime && data.startTime >= data.endTime) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["endTime"],
                message: "Giờ kết thúc phải sau giờ bắt đầu",
            });
        }
    }
}).openapi("CreateScheduleBody");

export const BulkCreateScheduleBody = z.object({
    staffId: z.string().uuid(),
    dates: z.array(workDate).min(1, "Cần ít nhất 1 ngày").max(60, "Tối đa 60 ngày"),
    shifts: z.array(z.nativeEnum(Shift)).min(1, "Cần ít nhất 1 ca"),
    note: z.string().trim().max(300).optional(),
}).openapi("BulkCreateScheduleBody");

export const UpdateScheduleBody = z.object({
    isWorking: z.boolean().optional(),
    note: z.string().trim().max(300).nullish(),
}).refine((v) => Object.keys(v).length > 0, "Không có trường nào để cập nhật")
    .openapi("UpdateScheduleBody");

export const ListSchedulesQuery = z.object({
    staffId: z.string().uuid().optional(),
    shift: z.nativeEnum(Shift).optional(),
    from: workDate.openapi({ description: "Ngày bắt đầu (bắt buộc)" }),
    to: workDate.openapi({ description: "Ngày kết thúc (bắt buộc)" }),
    isWorking: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
}).refine((v) => v.from <= v.to, { message: "from phải <= to", path: ["from"] })
    .refine((v) => {
        const days = (Date.parse(`${v.to}T00:00:00Z`) - Date.parse(`${v.from}T00:00:00Z`)) / 86_400_000;
        return days <= MAX_RANGE_DAYS;
    }, { message: `Khoảng thời gian tối đa ${MAX_RANGE_DAYS} ngày`, path: ["to"] })
    .openapi("ListSchedulesQuery");

const ScheduleItem = z.object({
    scheduleId: z.string().uuid(),
    staffId: z.string().uuid(),
    staffName: z.string(),
    workDate: z.date(),
    shift: z.nativeEnum(Shift),
    startTime: z.date(),
    endTime: z.date(),
    isWorking: z.boolean(),
    note: z.string().nullable(),
}).openapi("ScheduleItem");
export const CopySchedulesBody = z.object({
    sourceFrom: workDate,
    sourceTo: workDate,
    targetFrom: workDate.openapi({ description: "Ngày đầu của kỳ đích" }),
    staffId: z.string().uuid().optional(), // bỏ trống = copy cả phòng
}).refine((v) => v.sourceFrom <= v.sourceTo, { message: "sourceFrom phải <= sourceTo", path: ["sourceFrom"] })
    .refine((v) => {
        const days = (Date.parse(`${v.sourceTo}T00:00:00Z`) - Date.parse(`${v.sourceFrom}T00:00:00Z`)) / 86_400_000;
        return days <= 31;
    }, { message: "Khoảng nguồn tối đa 31 ngày", path: ["sourceTo"] })
    .openapi("CopySchedulesBody");

export const CopyScheduleResponse = envelope(
    z.object({
        sourceCount: z.number().openapi({ example: 10 }),
        created: z.number().openapi({ example: 8 }),
        skipped: z.number().openapi({ example: 2 }),
    }),
    "CopyScheduleResponse",
);
export const ScheduleListResponse = envelope(z.array(ScheduleItem), "ScheduleListResponse");
export const ScheduleResponse = envelope(ScheduleItem, "ScheduleResponse");
export const BulkScheduleResponse = envelope(
    z.object({
        requested: z.number().openapi({ example: 10 }),
        created: z.number().openapi({ example: 8 }),
        skipped: z.number().openapi({ example: 2 }),
    }),
    "BulkScheduleResponse",
);

export type ScheduleIdParams = z.infer<typeof ScheduleIdParams>;
export type CreateScheduleBody = z.infer<typeof CreateScheduleBody>;
export type BulkCreateScheduleBody = z.infer<typeof BulkCreateScheduleBody>;
export type UpdateScheduleBody = z.infer<typeof UpdateScheduleBody>;
export type ListSchedulesQuery = z.infer<typeof ListSchedulesQuery>;
export type CopySchedulesBody = z.infer<typeof CopySchedulesBody>;
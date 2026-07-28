import { AttendanceStatus, Shift } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";

const dateOnly = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Ngày không hợp lệ");

export const CheckAttendanceBody = z.object({
    token: z.string().trim().min(20, "Mã QR không hợp lệ").max(3000),
}).openapi("CheckAttendanceBody");

export const ListAttendanceQuery = PaginationQuery.extend({
    staffId: z.string().uuid().optional(),
    status: z.nativeEnum(AttendanceStatus).optional(),
    from: dateOnly,
    to: dateOnly,
}).refine((value) => value.from <= value.to, {
    message: "from phải nhỏ hơn hoặc bằng to",
    path: ["to"],
}).refine((value) => {
    const days = (
        Date.parse(`${value.to}T00:00:00Z`) - Date.parse(`${value.from}T00:00:00Z`)
    ) / 86_400_000;
    return days <= 92;
}, {
    message: "Khoảng thời gian tối đa 92 ngày",
    path: ["to"],
}).openapi("ListAttendanceQuery");

export const MyAttendanceQuery = PaginationQuery.extend({
    from: dateOnly,
    to: dateOnly,
}).refine((value) => value.from <= value.to, {
    message: "from phải nhỏ hơn hoặc bằng to",
    path: ["to"],
}).openapi("MyAttendanceQuery");

const AttendanceItem = z.object({
    attendanceId: z.string().uuid(),
    staffId: z.string().uuid(),
    staffName: z.string(),
    employeeCode: z.string(),
    scheduleId: z.string().uuid(),
    workDate: z.date(),
    shift: z.nativeEnum(Shift),
    startTime: z.date(),
    endTime: z.date(),
    checkIn: z.date().nullable(),
    checkOut: z.date().nullable(),
    lateMinutes: z.number(),
    status: z.nativeEnum(AttendanceStatus),
    note: z.string().nullable(),
}).openapi("AttendanceItem");

const TodayShiftItem = z.object({
    scheduleId: z.string().uuid(),
    workDate: z.date(),
    shift: z.nativeEnum(Shift),
    startTime: z.date(),
    endTime: z.date(),
    attendance: AttendanceItem.nullable(),
}).openapi("TodayAttendanceShift");

export const QrTokenResponse = envelope(z.object({
    token: z.string(),
    expiresAt: z.date(),
    expiresInSeconds: z.number(),
}), "AttendanceQrTokenResponse");

export const CheckAttendanceResponse = envelope(z.object({
    action: z.enum(["CHECK_IN", "CHECK_OUT", "ALREADY_CHECKED_IN"]),
    attendance: AttendanceItem,
}), "CheckAttendanceResponse");

export const TodayAttendanceResponse = envelope(
    z.array(TodayShiftItem),
    "TodayAttendanceResponse",
);
export const AttendanceListResponse = pagedEnvelope(AttendanceItem, "AttendanceListResponse");

export type CheckAttendanceBody = z.infer<typeof CheckAttendanceBody>;
export type ListAttendanceQuery = z.infer<typeof ListAttendanceQuery>;
export type MyAttendanceQuery = z.infer<typeof MyAttendanceQuery>;

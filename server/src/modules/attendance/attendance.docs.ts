import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import {
    AttendanceListResponse,
    CheckAttendanceBody,
    CheckAttendanceResponse,
    ListAttendanceQuery,
    MyAttendanceQuery,
    QrTokenResponse,
    TodayAttendanceResponse,
} from "./attendance.schema.js";

const json = <T extends z.ZodTypeAny>(schema: T) => ({
    content: { "application/json": { schema } },
});
const response = <T extends z.ZodTypeAny>(description: string, schema: T) => ({
    description,
    ...json(schema),
});
const error = (description: string) => ({
    description,
    ...json(ErrorResponse),
});
const secured = { security: [{ cookieAuth: [] }] };
const guarded = {
    401: error("Chưa đăng nhập"),
    403: error("Không đủ quyền"),
};

registry.registerPath({
    method: "post",
    path: "/api/v1/attendance/qr-token",
    tags: ["Attendance"],
    summary: "Tạo mã QR chấm công có hạn 15 phút (ADMIN)",
    ...secured,
    responses: {
        200: response("Đã tạo mã QR", QrTokenResponse),
        ...guarded,
    },
});

registry.registerPath({
    method: "post",
    path: "/api/v1/attendance/check",
    tags: ["Attendance"],
    summary: "Quét QR để check-in hoặc check-out",
    description:
        "Lần quét hợp lệ đầu tiên trong ca là check-in; lần quét sau là check-out. " +
        "Check-in muộn quá 10 phút mới tính là đi trễ; check-out chỉ được quét trong 10 phút cuối ca. " +
        "Mã QR phải còn hạn và nhân viên phải có ca làm hôm nay.",
    ...secured,
    request: { body: json(CheckAttendanceBody) },
    responses: {
        200: response("Chấm công thành công", CheckAttendanceResponse),
        400: error("QR hết hạn hoặc chưa đến giờ chấm công"),
        404: error("Không có ca làm hôm nay"),
        ...guarded,
    },
});

registry.registerPath({
    method: "get",
    path: "/api/v1/attendance/me/today",
    tags: ["Attendance"],
    summary: "Xem ca và trạng thái chấm công hôm nay",
    ...secured,
    responses: {
        200: response("OK", TodayAttendanceResponse),
        ...guarded,
    },
});

registry.registerPath({
    method: "get",
    path: "/api/v1/attendance/me",
    tags: ["Attendance"],
    summary: "Xem lịch sử chấm công của tôi",
    ...secured,
    request: { query: MyAttendanceQuery },
    responses: {
        200: response("OK", AttendanceListResponse),
        400: error("Khoảng ngày không hợp lệ"),
        ...guarded,
    },
});

registry.registerPath({
    method: "get",
    path: "/api/v1/attendance",
    tags: ["Attendance"],
    summary: "Danh sách chấm công toàn phòng khám (ADMIN)",
    description: "Lọc theo khoảng ngày, nhân viên và trạng thái chấm công.",
    ...secured,
    request: { query: ListAttendanceQuery },
    responses: {
        200: response("OK", AttendanceListResponse),
        400: error("Khoảng ngày không hợp lệ"),
        ...guarded,
    },
});

import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import { MessageResponse } from "../auth/auth.schema.js";
import {
    BulkCreateScheduleBody, BulkScheduleResponse, CopyScheduleResponse, CopySchedulesBody, CreateScheduleBody, ListSchedulesQuery,
    ScheduleIdParams, ScheduleListResponse, ScheduleResponse, UpdateScheduleBody,
} from "./schedule.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Không đủ quyền") };

registry.registerPath({
    method: "get", path: "/api/v1/schedules", tags: ["Schedules"],
    summary: "Xem lịch làm việc (theo khoảng ngày)",
    description:
        "Bắt buộc `from`/`to` (tối đa 92 ngày). ADMIN/lễ tân có thể lọc `staffId`; " +
        "bác sĩ luôn chỉ nhận lịch của chính mình dù truyền staffId khác.",
    ...secured, request: { query: ListSchedulesQuery },
    responses: { 200: res("OK", ScheduleListResponse), 400: err("Khoảng ngày không hợp lệ"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/schedules", tags: ["Schedules"],
    summary: "Xếp một ca (ADMIN, RECEPTIONIST)",
    description: "Giờ vào/ra suy ra từ ca theo giờ phòng khám. Trùng (nhân viên + ngày + ca) → 409.",
    ...secured, request: { body: json(CreateScheduleBody) },
    responses: {
        201: res("Đã xếp ca", ScheduleResponse),
        400: err("Nhân viên không hợp lệ / không ACTIVE"),
        409: err("Đã có ca này"), ...guarded,
    },
});
registry.registerPath({
    method: "post", path: "/api/v1/schedules/bulk", tags: ["Schedules"],
    summary: "Xếp ca hàng loạt (ADMIN, RECEPTIONIST)",
    description: "Tích ngày × ca cho một nhân viên. Ca đã tồn tại được bỏ qua (skipped).",
    ...secured, request: { body: json(BulkCreateScheduleBody) },
    responses: { 201: res("Kết quả", BulkScheduleResponse), 400: err("Nhân viên không hợp lệ"), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/schedules/{scheduleId}", tags: ["Schedules"],
    summary: "Chi tiết một ca",
    description: "Bác sĩ chỉ đọc được ca làm việc của chính mình.",
    ...secured, request: { params: ScheduleIdParams },
    responses: { 200: res("OK", ScheduleResponse), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "patch", path: "/api/v1/schedules/{scheduleId}", tags: ["Schedules"],
    summary: "Sửa ca / đánh dấu nghỉ (ADMIN, RECEPTIONIST)",
    description: "`isWorking=false` để đánh dấu nghỉ. Ghi chú tuỳ chọn.",
    ...secured, request: { params: ScheduleIdParams, body: json(UpdateScheduleBody) },
    responses: { 200: res("Đã cập nhật", ScheduleResponse), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "delete", path: "/api/v1/schedules/{scheduleId}", tags: ["Schedules"],
    summary: "Xoá ca (ADMIN, RECEPTIONIST)",
    description: "Bị chặn nếu ca đã có lịch hẹn hoặc đã chấm công.",
    ...secured, request: { params: ScheduleIdParams },
    responses: { 200: res("Đã xoá", MessageResponse), 400: err("Ca đang được tham chiếu"), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "post", path: "/api/v1/schedules/copy", tags: ["Schedules"],
    summary: "Sao chép lịch sang kỳ khác (ADMIN, RECEPTIONIST)",
    description:
        "Nhân bản roster từ [sourceFrom, sourceTo] sang bắt đầu tại targetFrom, giữ nguyên " +
        "nhân viên/ca/nghỉ, tính lại giờ. Ca đã tồn tại ở kỳ đích được bỏ qua (skipped). " +
        "Bỏ trống `staffId` để copy cả phòng.",
    ...secured, request: { body: json(CopySchedulesBody) },
    responses: { 201: res("Kết quả", CopyScheduleResponse), 400: err("Khoảng ngày không hợp lệ"), ...guarded },
});

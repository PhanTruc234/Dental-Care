import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import {
    AppointmentIdParams, AppointmentListResponse, AppointmentResponse,
    AvailableSlotsQuery, AvailableSlotsResponse,
    CancelBody, CreateAppointmentBody, ListAppointmentsQuery, RescheduleBody,
} from "./appointment.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Không đủ quyền") };
const nf = { 404: err("Không tìm thấy") };
const action = (path: string, summary: string, desc: string) =>
    registry.registerPath({
        method: "post", path, tags: ["Appointments"], summary, description: desc,
        ...secured, request: { params: AppointmentIdParams },
        responses: { 200: res("OK", AppointmentResponse), 400: err("Chuyển trạng thái không hợp lệ"), ...guarded, ...nf },
    });

registry.registerPath({
    method: "get", path: "/api/v1/appointments", tags: ["Appointments"],
    summary: "Danh sách lịch hẹn",
    description:
        "Lọc `dentistId`, `patientId`, `status`, `from`/`to`. " +
        "Bác sĩ luôn chỉ nhận lịch hẹn của chính mình dù truyền dentistId khác.",
    ...secured, request: { query: ListAppointmentsQuery },
    responses: { 200: res("OK", AppointmentListResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/appointments/available-slots", tags: ["Appointments"],
    summary: "Tìm khung giờ trống của bác sĩ",
    description:
        "Cho `dentistId` + `date` + `duration` (phút), trả danh sách mốc giờ trống kèm `scheduleId` " +
        "để đặt luôn. Đã trừ các lịch hẹn hiện có. `step` là bước nhảy giữa các mốc (mặc định 15 phút).",
    ...secured, request: { query: AvailableSlotsQuery },
    responses: { 200: res("OK", AvailableSlotsResponse), 400: err("Tham số không hợp lệ"), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/appointments/{appointmentId}", tags: ["Appointments"],
    summary: "Chi tiết lịch hẹn",
    description: "Bác sĩ chỉ đọc được lịch hẹn được phân công cho chính mình.",
    ...secured, request: { params: AppointmentIdParams },
    responses: { 200: res("OK", AppointmentResponse), ...guarded, ...nf },
});
registry.registerPath({
    method: "post", path: "/api/v1/appointments", tags: ["Appointments"],
    summary: "Đặt lịch (ADMIN, RECEPTIONIST)",
    description:
        "`dentistId` suy ra từ `scheduleId`. `duration` lấy từ dịch vụ nếu có `serviceId`. " +
        "Trùng khung giờ bác sĩ → 409 (kèm `details.candidates`). Có người đặt hộ thì cần `relationship`.",
    ...secured, request: { body: json(CreateAppointmentBody) },
    responses: {
        201: res("Đã đặt", AppointmentResponse),
        400: err("Ca/giờ/dịch vụ không hợp lệ"),
        409: err("Trùng khung giờ"), ...guarded,
    },
});
action("/api/v1/appointments/{appointmentId}/confirm", "Xác nhận", "PENDING → CONFIRMED");
action("/api/v1/appointments/{appointmentId}/check-in", "Check-in", "CONFIRMED → CHECKED_IN, set checkedInAt");
action("/api/v1/appointments/{appointmentId}/complete", "Hoàn thành", "CHECKED_IN → COMPLETED, set completedAt");
action("/api/v1/appointments/{appointmentId}/no-show", "Không đến", "PENDING/CONFIRMED → NO_SHOW");
registry.registerPath({
    method: "post", path: "/api/v1/appointments/{appointmentId}/cancel", tags: ["Appointments"],
    summary: "Huỷ lịch (ADMIN, RECEPTIONIST)", description: "Bất kỳ trạng thái chưa kết thúc → CANCELLED. Cần lý do.",
    ...secured, request: { params: AppointmentIdParams, body: json(CancelBody) },
    responses: { 200: res("Đã huỷ", AppointmentResponse), 400: err("Không thể huỷ"), ...guarded, ...nf },
});
registry.registerPath({
    method: "patch", path: "/api/v1/appointments/{appointmentId}/reschedule", tags: ["Appointments"],
    summary: "Đổi lịch (ADMIN, RECEPTIONIST)", description: "Chỉ khi PENDING/CONFIRMED. Kiểm lại ca + trùng giờ.",
    ...secured, request: { params: AppointmentIdParams, body: json(RescheduleBody) },
    responses: { 200: res("Đã đổi", AppointmentResponse), 400: err("Không thể đổi"), 409: err("Trùng giờ"), ...guarded, ...nf },
});

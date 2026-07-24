import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import {
    BookAppointmentBody, CancelMyBody, DentistIdParams, DentistsResponse,
    MyAppointmentIdParams, MyAppointmentResponse, MyAppointmentsQuery,
    MyAppointmentsResponse, SlotsQuery, SlotsResponse,
} from "./portal.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Chỉ dành cho bệnh nhân") };
const nf = { 404: err("Không tìm thấy") };

registry.registerPath({
    method: "get", path: "/api/v1/me/dentists", tags: ["Portal"],
    summary: "Danh sách bác sĩ để đặt lịch (PATIENT)",
    description: "Các bác sĩ đang làm việc, kèm chuyên khoa.",
    ...secured, responses: { 200: res("OK", DentistsResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/me/dentists/{dentistId}/slots", tags: ["Portal"],
    summary: "Giờ trống của bác sĩ (PATIENT)",
    description: "Khám tổng quát 30 phút. Trả mốc giờ trống kèm `scheduleId` để đặt.",
    ...secured, request: { params: DentistIdParams, query: SlotsQuery },
    responses: { 200: res("OK", SlotsResponse), 400: err("Tham số không hợp lệ"), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/me/appointments", tags: ["Portal"],
    summary: "Lịch hẹn của tôi (PATIENT)",
    description: "Chỉ lịch của chính bệnh nhân đăng nhập. Lọc `status`, `upcoming`.",
    ...secured, request: { query: MyAppointmentsQuery },
    responses: { 200: res("OK", MyAppointmentsResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/me/appointments/{appointmentId}", tags: ["Portal"],
    summary: "Chi tiết lịch của tôi (PATIENT)",
    ...secured, request: { params: MyAppointmentIdParams },
    responses: { 200: res("OK", MyAppointmentResponse), ...guarded, ...nf },
});
registry.registerPath({
    method: "post", path: "/api/v1/me/appointments", tags: ["Portal"],
    summary: "Tự đặt lịch (PATIENT)",
    description:
        "Đặt khám tổng quát cho CHÍNH MÌNH. Chọn slot (`scheduleId` + `scheduledAt`) từ endpoint giờ trống, " +
        "ghi triệu chứng vào `note`. Lịch vào trạng thái PENDING chờ phòng khám xác nhận. " +
        "Chỉ đặt lịch tương lai; tối đa 3 lịch chưa hoàn thành.",
    ...secured, request: { body: json(BookAppointmentBody) },
    responses: {
        201: res("Đã đặt", MyAppointmentResponse),
        400: err("Quá khứ / vượt giới hạn / ca không hợp lệ"),
        409: err("Trùng giờ"), ...guarded,
    },
});
registry.registerPath({
    method: "post", path: "/api/v1/me/appointments/{appointmentId}/cancel", tags: ["Portal"],
    summary: "Tự huỷ lịch (PATIENT)",
    description: "Chỉ huỷ lịch của mình khi PENDING/CONFIRMED và phải trước giờ hẹn ít nhất 2 giờ.",
    ...secured, request: { params: MyAppointmentIdParams, body: json(CancelMyBody) },
    responses: { 200: res("Đã huỷ", MyAppointmentResponse), 400: err("Không thể huỷ"), ...guarded, ...nf },
});

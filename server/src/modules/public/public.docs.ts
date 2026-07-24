import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import { GuestBookingBody, GuestBookingResponse } from "./public.schema.js";
import { DentistIdParams, DentistsResponse, SlotsQuery, SlotsResponse } from "../portal/portal.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });

registry.registerPath({
    method: "get", path: "/api/v1/public/dentists", tags: ["Public"],
    summary: "Danh sách bác sĩ (công khai)",
    description: "Không cần đăng nhập. Dùng cho trang đặt lịch của khách vãng lai.",
    responses: { 200: res("OK", DentistsResponse) },
});
registry.registerPath({
    method: "get", path: "/api/v1/public/dentists/{dentistId}/slots", tags: ["Public"],
    summary: "Giờ trống của bác sĩ (công khai)",
    description: "Không cần đăng nhập. Khám tổng quát 30 phút.",
    request: { params: DentistIdParams, query: SlotsQuery },
    responses: { 200: res("OK", SlotsResponse), 400: err("Tham số không hợp lệ") },
});
registry.registerPath({
    method: "post", path: "/api/v1/public/appointments", tags: ["Public"],
    summary: "Đặt lịch không cần đăng nhập (guest)",
    description:
        "Khách điền tên + SĐT + email. Lịch vào PENDING, phòng khám gọi SĐT xác nhận. " +
        "Để xem lại lịch, khách đăng ký tài khoản bằng CHÍNH email này (xác thực email) rồi vào /me/appointments — " +
        "hệ thống khớp lịch theo email đã xác thực. Giới hạn tần suất chống spam.",
    request: { body: json(GuestBookingBody) },
    responses: {
        201: res("Đã đặt", GuestBookingResponse),
        400: res("Quá khứ / vượt giới hạn / ca không hợp lệ", ErrorResponse),
        409: err("Trùng giờ"),
        429: err("Quá nhiều yêu cầu"),
    },
});

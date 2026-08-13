import { registry } from "@/shared/openapi/registry.js";
import { ErrorResponse } from "@/shared/openapi/error.schema.js";
import { envelope } from "@/shared/openapi/envelope.js";
import { z } from "@/shared/openapi/zod.js";
import {
    AddPayrollItemBody, CancelPayrollBody, GeneratePayrollBody, ListPayrollsQuery,
    PayrollIdParams, PayrollItemIdParams, PayrollResponse, PayrollsResponse,
    SalariesResponse, SalaryQuery, SetSalaryBody,
} from "./payroll.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Không đủ quyền (chỉ ADMIN)") };

const SalaryResponse = envelope(
    z.object({ salaryId: z.string(), baseSalary: z.number(), effectiveFrom: z.string() }),
    "SalaryResponse",
);
const GeneratePayrollResponse = envelope(
    z.object({ message: z.string(), created: z.array(z.string()), skipped: z.array(z.string()) }),
    "GeneratePayrollResponse",
);

registry.registerPath({
    method: "post", path: "/api/v1/payrolls/salaries", tags: ["Payroll"],
    summary: "Đặt / tăng lương cơ bản (ADMIN)",
    description: "Tăng lương = thêm mốc mới theo `effectiveFrom`; nhập trùng ngày thì ghi đè. Giữ lịch sử lương.",
    ...secured, request: { body: json(SetSalaryBody) },
    responses: { 201: res("Đã lưu", SalaryResponse), 404: err("Không tìm thấy nhân viên"), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/payrolls/salaries", tags: ["Payroll"],
    summary: "Lịch sử lương của một nhân viên (ADMIN)",
    ...secured, request: { query: SalaryQuery },
    responses: { 200: res("OK", SalariesResponse), ...guarded },
});

registry.registerPath({
    method: "post", path: "/api/v1/payrolls/generate", tags: ["Payroll"],
    summary: "Tạo bảng lương kỳ (ADMIN)",
    description: "Tự động tính base + hoa hồng (hoá đơn PAID) + phạt trễ + trừ vắng (ca đã xếp thiếu chấm công). Bỏ trống `staffIds` = cả phòng. Nên chạy sau khi kỳ kết thúc.",
    ...secured, request: { body: json(GeneratePayrollBody) },
    responses: { 201: res("Đã tạo", GeneratePayrollResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/payrolls", tags: ["Payroll"],
    summary: "Danh sách bảng lương (ADMIN)",
    description: "Lọc `month`, `year`, `staffId`, `status`. Phân trang, kỳ mới nhất trước.",
    ...secured, request: { query: ListPayrollsQuery },
    responses: { 200: res("OK", PayrollsResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/payrolls/{payrollId}", tags: ["Payroll"],
    summary: "Chi tiết phiếu lương (ADMIN)",
    description: "Gồm từng dòng: lương cơ bản, hoa hồng theo hoá đơn, thưởng/phạt/phụ cấp.",
    ...secured, request: { params: PayrollIdParams },
    responses: { 200: res("OK", PayrollResponse), 404: err("Không tìm thấy"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/payrolls/{payrollId}/items", tags: ["Payroll"],
    summary: "Thêm thưởng / phạt / phụ cấp (ADMIN)",
    description: "Chỉ khi bảng lương ở trạng thái DRAFT. Tính lại tổng.",
    ...secured, request: { params: PayrollIdParams, body: json(AddPayrollItemBody) },
    responses: { 201: res("Đã thêm", PayrollResponse), 400: err("Bảng lương đã chốt"), 404: err("Không tìm thấy"), ...guarded },
});
registry.registerPath({
    method: "delete", path: "/api/v1/payrolls/{payrollId}/items/{itemId}", tags: ["Payroll"],
    summary: "Xoá một khoản thủ công (ADMIN)",
    description: "Chỉ khi DRAFT; không xoá được dòng hệ thống (lương cơ bản / hoa hồng).",
    ...secured, request: { params: PayrollItemIdParams },
    responses: { 200: res("Đã xoá", PayrollResponse), 400: err("Không xoá được"), 404: err("Không tìm thấy"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/payrolls/{payrollId}/confirm", tags: ["Payroll"],
    summary: "Chốt bảng lương (ADMIN)", description: "DRAFT → CONFIRMED.",
    ...secured, request: { params: PayrollIdParams },
    responses: { 200: res("Đã chốt", PayrollResponse), 400: err("Sai trạng thái"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/payrolls/{payrollId}/pay", tags: ["Payroll"],
    summary: "Đánh dấu đã chi lương (ADMIN)", description: "CONFIRMED → PAID, đóng dấu thời điểm chi.",
    ...secured, request: { params: PayrollIdParams },
    responses: { 200: res("Đã chi", PayrollResponse), 400: err("Sai trạng thái"), ...guarded },
});
registry.registerPath({
    method: "post", path: "/api/v1/payrolls/{payrollId}/cancel", tags: ["Payroll"],
    summary: "Huỷ bảng lương (ADMIN)", description: "DRAFT|CONFIRMED → CANCELLED. Đã PAID thì không huỷ.",
    ...secured, request: { params: PayrollIdParams, body: json(CancelPayrollBody) },
    responses: { 200: res("Đã huỷ", PayrollResponse), 400: err("Không huỷ được"), ...guarded },
});
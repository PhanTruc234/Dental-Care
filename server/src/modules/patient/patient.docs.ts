import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import { MessageResponse } from "../auth/auth.schema.js";
import {
    CreatePatientBody, DuplicatesQuery, DuplicatesResponse, ListPatientsQuery,
    PatientIdParams, PatientListResponse, PatientResponse, UpdatePatientBody,
} from "./patient.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Không đủ quyền") };

registry.registerPath({
    method: "get", path: "/api/v1/patients", tags: ["Patients"],
    summary: "Danh sách bệnh nhân",
    description: "Phân trang. `search` tra theo tên / SĐT / mã bệnh nhân. `includeDeleted=true` để xem cả hồ sơ đã xoá.",
    ...secured, request: { query: ListPatientsQuery },
    responses: { 200: res("OK", PatientListResponse), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/patients/duplicates", tags: ["Patients"],
    summary: "Tra hồ sơ trùng",
    description: "Gọi khi lễ tân đang nhập, theo `phone` / `citizenId` / `fullName`. Chỉ trả hồ sơ chưa xoá.",
    ...secured, request: { query: DuplicatesQuery },
    responses: { 200: res("OK", DuplicatesResponse), 400: err("Thiếu tiêu chí"), ...guarded },
});
registry.registerPath({
    method: "get", path: "/api/v1/patients/{patientId}", tags: ["Patients"],
    summary: "Chi tiết bệnh nhân (gồm dị ứng, bệnh nền)",
    ...secured, request: { params: PatientIdParams },
    responses: { 200: res("OK", PatientResponse), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "post", path: "/api/v1/patients", tags: ["Patients"],
    summary: "Tạo bệnh nhân (ADMIN, RECEPTIONIST)",
    description:
        "Chỉ `fullName` bắt buộc — hỗ trợ bệnh nhân vãng lai thông tin tối thiểu. " +
        "Trùng SĐT trả 409 kèm `details.candidates`; gửi lại `confirmDuplicate=true` nếu chắc là người khác. " +
        "Trùng CCCD luôn bị chặn.",
    ...secured, request: { body: json(CreatePatientBody) },
    responses: {
        201: res("Đã tạo", PatientResponse),
        409: err("Trùng SĐT (kèm danh sách) hoặc trùng CCCD"),
        ...guarded,
    },
});
registry.registerPath({
    method: "patch", path: "/api/v1/patients/{patientId}", tags: ["Patients"],
    summary: "Cập nhật hồ sơ (ADMIN, RECEPTIONIST, DENTIST)",
    description: "Bác sĩ cập nhật dị ứng/bệnh nền trong quá trình khám.",
    ...secured, request: { params: PatientIdParams, body: json(UpdatePatientBody) },
    responses: { 200: res("Đã cập nhật", PatientResponse), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "delete", path: "/api/v1/patients/{patientId}", tags: ["Patients"],
    summary: "Xoá mềm hồ sơ (ADMIN)",
    description: "Hồ sơ y tế không xoá cứng — chỉ đánh dấu deletedAt.",
    ...secured, request: { params: PatientIdParams },
    responses: { 200: res("Đã xoá", MessageResponse), ...guarded, 404: err("Không tìm thấy") },
});
registry.registerPath({
    method: "post", path: "/api/v1/patients/{patientId}/restore", tags: ["Patients"],
    summary: "Khôi phục hồ sơ (ADMIN)",
    ...secured, request: { params: PatientIdParams },
    responses: { 200: res("Đã khôi phục", PatientResponse), ...guarded, 404: err("Không tìm thấy") },
});
import { registry } from "../../shared/openapi/registry.js";
import { ErrorResponse } from "../../shared/openapi/error.schema.js";
import { z } from "../../shared/openapi/zod.js";
import { MessageResponse } from "../auth/auth.schema.js";
import {
    AddItemBody, AddPrescriptionBody, AttachmentIdParams, AttachmentUrlResponse, CreateRecordBody,
    ItemIdParams, ListRecordsQuery, PrescriptionIdParams, RecordIdParams, RecordResponse, RecordsResponse,
    UpdateRecordBody, VoidBody,
} from "./treatment.schema.js";

const json = <T extends z.ZodTypeAny>(s: T) => ({ content: { "application/json": { schema: s } } });
const res = <T extends z.ZodTypeAny>(d: string, s: T) => ({ description: d, ...json(s) });
const err = (d: string) => ({ description: d, ...json(ErrorResponse) });
const secured = { security: [{ cookieAuth: [] }] };
const guarded = { 401: err("Chưa đăng nhập"), 403: err("Không đủ quyền") };
const nf = { 404: err("Không tìm thấy") };
const T = ["Treatments"];

registry.registerPath({ method: "post", path: "/api/v1/treatments", tags: T, summary: "Tạo hồ sơ điều trị (DRAFT)", ...secured, request: { body: json(CreateRecordBody) }, responses: { 201: res("Đã tạo", RecordResponse), 400: err("Dữ liệu không hợp lệ"), ...guarded } });
registry.registerPath({ method: "get", path: "/api/v1/treatments", tags: T, summary: "Danh sách hồ sơ", ...secured, request: { query: ListRecordsQuery }, responses: { 200: res("OK", RecordsResponse), ...guarded } });
registry.registerPath({ method: "get", path: "/api/v1/treatments/{treatmentRecordId}", tags: T, summary: "Chi tiết hồ sơ", ...secured, request: { params: RecordIdParams }, responses: { 200: res("OK", RecordResponse), ...guarded, ...nf } });
registry.registerPath({ method: "patch", path: "/api/v1/treatments/{treatmentRecordId}", tags: T, summary: "Sửa hồ sơ (chỉ DRAFT)", ...secured, request: { params: RecordIdParams, body: json(UpdateRecordBody) }, responses: { 200: res("OK", RecordResponse), 400: err("Đã chốt / dữ liệu sai"), ...guarded, ...nf } });
registry.registerPath({ method: "post", path: "/api/v1/treatments/{treatmentRecordId}/items", tags: T, summary: "Thêm dịch vụ (snapshot giá)", ...secured, request: { params: RecordIdParams, body: json(AddItemBody) }, responses: { 200: res("OK", RecordResponse), 400: err("Đã chốt / dịch vụ sai"), ...guarded, ...nf } });
registry.registerPath({ method: "delete", path: "/api/v1/treatments/{treatmentRecordId}/items/{treatmentItemId}", tags: T, summary: "Xoá dịch vụ (chỉ DRAFT)", ...secured, request: { params: ItemIdParams }, responses: { 200: res("OK", RecordResponse), ...guarded, ...nf } });
registry.registerPath({ method: "post", path: "/api/v1/treatments/{treatmentRecordId}/prescriptions", tags: T, summary: "Kê thuốc (cảnh báo dị ứng)", description: "Trùng dị ứng → 409 (kèm details); gửi confirmAllergy=true để kê bất chấp. Trừ kho ở bước finalize.", ...secured, request: { params: RecordIdParams, body: json(AddPrescriptionBody) }, responses: { 200: res("OK", RecordResponse), 409: err("Cảnh báo dị ứng"), ...guarded, ...nf } });
registry.registerPath({ method: "delete", path: "/api/v1/treatments/{treatmentRecordId}/prescriptions/{prescriptionId}", tags: T, summary: "Xoá đơn thuốc (chỉ DRAFT)", ...secured, request: { params: PrescriptionIdParams }, responses: { 200: res("OK", RecordResponse), ...guarded, ...nf } });
registry.registerPath({ method: "post", path: "/api/v1/treatments/{treatmentRecordId}/finalize", tags: T, summary: "Chốt hồ sơ (trừ kho FEFO)", description: "DRAFT → FINALIZED. Trừ kho tất cả đơn thuốc theo FEFO trong 1 transaction. Thiếu kho → 400, hồ sơ giữ DRAFT.", ...secured, request: { params: RecordIdParams }, responses: { 200: res("Đã chốt", RecordResponse), 400: err("Không đủ tồn / đã chốt"), ...guarded, ...nf } });
registry.registerPath({ method: "post", path: "/api/v1/treatments/{treatmentRecordId}/void", tags: T, summary: "Huỷ hồ sơ (ADMIN)", description: "Không hoàn kho. Cần lý do.", ...secured, request: { params: RecordIdParams, body: json(VoidBody) }, responses: { 200: res("Đã huỷ", RecordResponse), ...guarded, ...nf } });
registry.registerPath({ method: "post", path: "/api/v1/treatments/{treatmentRecordId}/attachments", tags: T, summary: "Tải ảnh/X-quang", description: "multipart/form-data: field `file` (ảnh/PDF ≤10MB) + `type`. Lưu MinIO, chỉ trả metadata.", ...secured, request: { params: RecordIdParams, body: { content: { "multipart/form-data": { schema: z.object({ file: z.any(), type: z.string() }) } } } }, responses: { 201: res("Đã tải", MessageResponse), 400: err("File sai / hồ sơ huỷ"), ...guarded, ...nf } });
registry.registerPath({ method: "get", path: "/api/v1/treatments/attachments/{attachmentId}/url", tags: T, summary: "Lấy link xem ảnh (có hạn 5 phút)", ...secured, request: { params: AttachmentIdParams }, responses: { 200: res("OK", AttachmentUrlResponse), ...guarded, ...nf } });
registry.registerPath({ method: "delete", path: "/api/v1/treatments/attachments/{attachmentId}", tags: T, summary: "Xoá tệp (ADMIN)", ...secured, request: { params: AttachmentIdParams }, responses: { 200: res("Đã xoá", MessageResponse), ...guarded, ...nf } });
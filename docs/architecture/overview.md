# Architecture Overview

DentalCare là hệ thống quản lý phòng khám nha khoa gồm frontend React/Vite và backend Express/TypeScript. Backend expose API dưới prefix `/api/v1`, frontend gọi API qua `axiosClient` và gửi cookie để duy trì phiên đăng nhập.

## Lớp Kiến Trúc Hiện Tại

```txt
Client React/Vite
  -> Axios client (baseURL + withCredentials + refresh token)
  -> Express route /api/v1
  -> JWT Auth Guard (đọc access token/cookie)
  -> Role Guard (kiểm tra role enum)
  -> Data Scope Policy (giới hạn dữ liệu theo dentist/patient nếu cần)
  -> Zod Validation (body/query/params)
  -> Controller
  -> Service
  -> Prisma ORM
  -> PostgreSQL
```

Các lớp hỗ trợ:

```txt
-> Response wrapper { message, data }
-> Error wrapper { status, message, requestId, details? }
-> Audit log cho thao tác quan trọng
-> OpenAPI registry sinh /api-docs
-> Background jobs cho reminder/cleanup/no-show
-> Storage service cho file y tế
-> PayOS service cho payment link
```

## Module Chính

| Nhóm | Module |
| --- | --- |
| Nền tảng | auth, users, staff, audit |
| Danh mục | specialties, service-categories, services, manufacturers, medicines |
| Vận hành phòng khám | patients, schedules, appointments, attendance |
| Điều trị | treatments, treatment items, prescriptions, attachments |
| Kho và tài chính | inventories, invoices, payments, payment links |
| Public/portal | public booking, patient portal |

## Health Check

```http
GET /api/v1/health
```

Hiện tại kiểm tra:

- API server đang chạy.
- Trả `status: "ok"`.
- Trả `uptime` của process.

Response mẫu:

```json
{
  "status": "ok",
  "uptime": 123.45
}
```

Ghi chú:

- Health check hiện chưa query database.
- Nếu deploy production nên cân nhắc thêm DB check nhẹ hoặc endpoint readiness riêng.
- Không nên kiểm tra MinIO/PayOS/SMTP trong mọi health check request vì có thể làm chậm hoặc phụ thuộc service ngoài.

## Roadmap Sprint

| Sprint | Phạm vi |
| --- | --- |
| 1 | Auth, access token, refresh token, session, route guard |
| 2 | User admin, staff, specialty, service, medicine, manufacturer |
| 3 | Patient, schedule, appointment, public/portal booking |
| 4 | Treatment record, treatment item, prescription, attachment, finalize |
| 5 | Inventory, medicine batch, stock transaction, FEFO, low stock |
| 6 | Invoice, payment, PayOS, PDF |
| 7 | Attendance, audit log, OpenAPI, hardening |

Chi tiết:

- [Sprint 1 plan](../sprints/sprint-1-plan.md)
- [Sprint 2 plan](../sprints/sprint-2-plan.md)
- [Sprint 3 plan](../sprints/sprint-3-plan.md)
- [Sprint 4 plan](../sprints/sprint-4-plan.md)
- [Sprint 5 plan](../sprints/sprint-5-plan.md)
- [Sprint 6 plan](../sprints/sprint-6-plan.md)
- [Sprint 7 plan](../sprints/sprint-7-plan.md)

## Data Flow Chính

```txt
Patient
  -> Appointment
  -> TreatmentRecord
  -> TreatmentItem / Prescription
  -> Inventory deduction
  -> Invoice
  -> Payment / PaymentLink / PDF
```

## Các Quyết Định Kiến Trúc

- [001 - Prisma ORM](../decisions/001-prisma-orm.md)
- [002 - Zod validation](../decisions/002-zod-validation.md)
- [003 - Repository structure](../decisions/003-repository-structure.md)
- [004 - Session storage](../decisions/004-session-storage.md)
- [005 - Audit log](../decisions/005-audit-log.md)
- [006 - File storage MinIO](../decisions/006-file-storage-minio.md)
- [007 - Payment PayOS](../decisions/007-payment-payos.md)

# DentalCare Docs

Tài liệu phân tích hệ thống quản lý phòng khám nha khoa DentalCare. Cấu trúc được chia giống tài liệu kiến trúc: API, architecture, database theo sprint, decisions, features, phases và sprint plans.

## Cấu Trúc Docs

```txt
docs/
  api/
    endpoint-groups.md
    openapi-notes.md
    response-examples.md
  architecture/
    authentication.md
    business-rules.md
    multi-tenancy.md
    overview.md
    repository-structure.md
    response-format.md
    security-and-permissions.md
  database/
    migrations-and-seed.md
    relationships.md
    schema-summary.md
    schema-sprint1.md
    schema-sprint2.md
    schema-sprint3.md
    schema-sprint4.md
    schema-sprint5.md
    schema-sprint6.md
    schema-sprint7.md
  decisions/
    001-prisma-orm.md
    002-zod-validation.md
    003-repository-structure.md
    004-session-storage.md
    005-audit-log.md
    006-file-storage-minio.md
    007-payment-payos.md
  features/
    module-summary.md
    workflow-summary.md
    auth-and-access.md
    clinic-operations.md
    treatment-inventory-invoice.md
    attendance.md
  phases/
    phase-01-foundation.md
    phase-02-clinic-operations.md
    phase-03-business-operations.md
    phase-04-hardening.md
  sprints/
    README.md
    sprint-1-plan.md
    sprint-2-plan.md
    sprint-3-plan.md
    sprint-4-plan.md
    sprint-5-plan.md
    sprint-6-plan.md
    sprint-7-plan.md
    sprint-01-auth-access.md
    sprint-02-users-staff-catalog.md
    sprint-03-clinic-booking.md
    sprint-04-treatment.md
    sprint-05-inventory.md
    sprint-06-invoices-payments.md
    sprint-07-attendance-audit-hardening.md
```

## Đọc Nhanh

- Tổng quan kiến trúc, health check và roadmap: [architecture/overview.md](architecture/overview.md)
- Auth/JWT/session: [architecture/authentication.md](architecture/authentication.md)
- Scope dữ liệu/multi-tenancy hiện trạng: [architecture/multi-tenancy.md](architecture/multi-tenancy.md)
- Cấu trúc repo: [architecture/repository-structure.md](architecture/repository-structure.md)
- API response: [architecture/response-format.md](architecture/response-format.md)
- Schema theo sprint: `database/schema-sprint*.md`
- Quyết định kiến trúc: `decisions/00x-*.md`
- Sprint plan dạng "làm gì, có gì, đầu vào, kết quả": [sprints/README.md](sprints/README.md)

## Roadmap Sprint

| Sprint | Phạm vi | Link |
| --- | --- | --- |
| 1 | Auth, JWT, refresh token, session | [sprint-1-plan.md](sprints/sprint-1-plan.md) |
| 2 | User, staff, catalog | [sprint-2-plan.md](sprints/sprint-2-plan.md) |
| 3 | Patient, schedule, appointment, booking | [sprint-3-plan.md](sprints/sprint-3-plan.md) |
| 4 | Treatment, prescription, attachment | [sprint-4-plan.md](sprints/sprint-4-plan.md) |
| 5 | Inventory, FEFO, stock transaction | [sprint-5-plan.md](sprints/sprint-5-plan.md) |
| 6 | Invoice, payment, PayOS, PDF | [sprint-6-plan.md](sprints/sprint-6-plan.md) |
| 7 | Attendance, audit, hardening | [sprint-7-plan.md](sprints/sprint-7-plan.md) |

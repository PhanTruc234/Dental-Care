# Repository Structure

Tài liệu này mô tả cây thư mục ở mức nhóm chức năng. Không liệt kê toàn bộ file con để tránh rối, nhưng có giải thích rõ vai trò từng khu vực.

## Cây Tổng Quan

```txt
DentailCare/
  client/
    src/
      features/        # Mỗi nghiệp vụ FE nằm theo module
      routes/          # Router, ProtectedRoute, RoleRoute
      shared/          # API client, constants, hooks, component dùng chung
      components/      # Layout và component chung
      pages/           # Trang public/admin cấp cao
  server/
    src/
      modules/         # Auth, staff, patient, appointment, treatment, invoice...
      routes/          # Mount các module dưới /api/v1
      shared/          # Middleware, config, service, util, OpenAPI
      scripts/         # Seed dữ liệu ban đầu
    prisma/
      schema.prisma    # Model và enum DB
      migrations/      # Lịch sử migration
  docs/
    architecture/      # Kiến trúc, response, permission, business rules
    api/               # Nhóm endpoint, OpenAPI, response examples
    database/          # Schema, relationship, migration/seed
    features/          # Chức năng theo module/cụm nghiệp vụ
    phases/            # Giai đoạn triển khai
```

## Backend Module Pattern

Mỗi module backend thường đi theo dạng:

```txt
<module>/
  <module>.route.ts       # Khai báo endpoint và middleware
  <module>.controller.ts  # Nhận request, gọi service, trả response
  <module>.service.ts     # Nghiệp vụ chính
  <module>.schema.ts      # Zod schema cho body/query/response
  <module>.docs.ts        # OpenAPI docs nếu module có docs
```

Ví dụ module `appointment`:

- `appointment.route.ts`: khai báo list, available-slots, create, confirm, check-in, complete, cancel, reschedule.
- `appointment.controller.ts`: nhận `req.user`, `req.query`, `req.params`, `req.body` rồi gọi service.
- `appointment.service.ts`: xử lý slot, overlap, trạng thái appointment, audit và email.
- `appointment.schema.ts`: định nghĩa `CreateAppointmentBody`, `ListAppointmentsQuery`, `AppointmentResponse`.
- `appointment.docs.ts`: đăng ký endpoint vào OpenAPI.

## Backend Shared Layer

| Khu vực | Vai trò |
| --- | --- |
| `shared/configs` | Env, Prisma, logger, security, rate limit |
| `shared/middlewares` | Auth, permission, validate, error handler, http logger |
| `shared/services` | Audit, email, storage, PayOS, PDF |
| `shared/utils` | Response helper, paginate, password, token, text, time |
| `shared/openapi` | Registry, envelope, zod-openapi, document generator |
| `shared/jobs` | Cron/job nhắc lịch, token cleanup, no-show |

Shared layer không nên chứa nghiệp vụ riêng của một module. Nó chỉ nên chứa phần dùng chung.

## Frontend Feature Pattern

Mỗi feature frontend thường có:

```txt
<feature>/
  api/          # Hàm gọi API
  hooks/        # React Query/mutation hooks
  pages/        # Trang chính
  components/   # Dialog/form/table theo nghiệp vụ
  schemas/      # Validate form nếu có
  types.ts      # Type dùng trong feature
```

Ví dụ:

- `features/appointments`: bảng lịch hẹn, dialog tạo/sửa lịch, API appointment.
- `features/patients`: danh sách, form tạo/sửa, detail page.
- `features/treatments`: danh sách hồ sơ, detail, add item, add prescription.
- `features/invoices`: danh sách hóa đơn, detail, payment dialogs, PayOS dialog.
- `features/attendance`: trang chấm công, QR panel, scanner dialog.

## Route Frontend Chính

Các route admin chính:

| Route | Feature |
| --- | --- |
| `/admin/appointments` | Lịch hẹn |
| `/admin/schedules` | Lịch làm |
| `/admin/attendance` | Chấm công |
| `/admin/patients` | Bệnh nhân |
| `/admin/staff` | Nhân viên |
| `/admin/treatments` | Điều trị |
| `/admin/invoices` | Hóa đơn |
| `/admin/inventory` | Kho |
| `/admin/medicines` | Thuốc |
| `/admin/services` | Dịch vụ |
| `/admin/audit` | Audit logs |

Một số route nằm dưới `RoleRoute` chỉ cho admin như staff, medicines, manufacturers, services, audit.

## Mapping FE Và BE

| Frontend feature | Backend module |
| --- | --- |
| `features/auth` | `modules/auth` |
| `features/staff` | `modules/staff`, `modules/user` |
| `features/patients` | `modules/patient` |
| `features/schedules` | `modules/schedule` |
| `features/appointments` | `modules/appointment` |
| `features/attendance` | `modules/attendance` |
| `features/treatments` | `modules/treatment` |
| `features/inventory` | `modules/inventory` |
| `features/invoices` | `modules/invoice` |
| `features/medicines` | `modules/medicine` |
| `features/services` | `modules/service`, `modules/service-category` |

## Nhận Xét Nhanh

- Repo đang đi theo hướng feature/module rõ ràng, dễ map FE với BE.
- `server/src/routes/index.ts` là nơi nhìn nhanh toàn bộ API module.
- `client/src/routes/AppRouter.tsx` là nơi nhìn nhanh toàn bộ màn hình chính.
- `server/prisma/schema.prisma` là nơi nhìn nhanh toàn bộ dữ liệu nghiệp vụ.
- `docs/` hiện đóng vai trò tài liệu phân tích, không ảnh hưởng runtime.

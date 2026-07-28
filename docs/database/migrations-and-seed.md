# Migrations And Seed

Migrations nằm trong `server/prisma/migrations`. Repo đang có migration từ lúc khởi tạo schema đến các bổ sung cho appointment, inventory, treatment, invoice và email reminder.

## Các Nhóm Migration Chính

| Nhóm | Ý nghĩa |
| --- | --- |
| Init/refine | Tạo schema ban đầu và chỉnh quan hệ nha sĩ/nhân viên |
| Auth token | Thêm refresh token, reset password, password changed at |
| Patient/search | Chỉnh phone optional, thêm tìm kiếm full name |
| Appointment | Ràng buộc overlap lịch hẹn |
| Inventory | Constraint tồn kho và giao dịch kho |
| Treatment | Trạng thái hồ sơ điều trị |
| Invoice/PayOS | Hóa đơn, payment link, kiểm tra thanh toán |
| Reminder | Job nhắc lịch hẹn qua email |

## Danh Sách Migration Hiện Có

| Migration | Phân tích ngắn |
| --- | --- |
| `20260714153932_init` | Khởi tạo schema nền |
| `20260714154455_refine_doctor_to_dentist` | Chuẩn hóa cách gọi doctor/dentist |
| `20260715103124_refine` | Chỉnh schema sau init |
| `20260715110525_add_token_for_user` | Thêm token liên quan user |
| `20260715152129_refine_phone_optional` | Cho phép phone optional ở một số luồng |
| `20260715153305_add_password_reset` | Thêm reset password |
| `20260716103359_add_password_changed_at` | Theo dõi thời điểm đổi mật khẩu |
| `20260720181751_remove_staff_id_in_appointment` | Tinh chỉnh relation appointment |
| `20260721164908_add_code_for_specialty` | Thêm mã chuyên khoa |
| `20260724100217_add_full_name_search` | Thêm field tìm kiếm tên |
| `20260724142354_add_appointment_overlap_exclude` | Chống trùng lịch hẹn |
| `20260725121553_add_inventory_check_constraints` | Constraint kho |
| `20260726055916_add_treatment_status` | Thêm trạng thái treatment |
| `20260726192422_add_invoice_payment_payos` | Thêm invoice/payment/PayOS |
| `20260726192937_add_invoice_checks` | Bổ sung check cho invoice |
| `20260728190000_add_appointment_email_reminder` | Thêm dữ liệu hỗ trợ reminder |

## Seed

Script seed hiện nằm ở `server/src/scripts/seed.ts`.

Seed chính:

- Đọc `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME`.
- Tạo user role `ADMIN`.
- Tạo hồ sơ staff admin với mã `NV000001`.
- Nếu admin đã tồn tại thì bỏ qua.

## Quy Trình Setup Database Mới

```txt
Tạo DATABASE_URL
  -> chạy migration
  -> generate Prisma client nếu cần
  -> seed admin đầu tiên
  -> đăng nhập bằng admin seed
  -> tạo danh mục/nhân viên/dữ liệu nghiệp vụ
```

## Ghi Chú Vận Hành

- Cần cấu hình `DATABASE_URL` trước khi migrate/seed.
- Với môi trường mới, thứ tự thường là migrate trước, seed admin sau.
- Không nên sửa migration cũ đã chạy ở môi trường dùng chung; nên tạo migration mới.
- Seed hiện chỉ tạo admin nền, không seed dữ liệu demo đầy đủ như service, medicine, patient.
- Nếu cần demo nhanh, có thể bổ sung seed riêng cho danh mục nhưng nên tách khỏi seed admin.

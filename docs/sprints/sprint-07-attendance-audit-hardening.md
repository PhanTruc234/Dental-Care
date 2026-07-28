# Sprint 07 - Attendance, Audit And Hardening

Sprint này hoàn thiện các chức năng vận hành sau cùng: chấm công, audit log, OpenAPI docs, và kiểm tra chất lượng trước khi demo/deploy.

## Mục Tiêu Sprint

- Nhân viên chấm công bằng QR.
- Admin xem lịch sử chấm công toàn hệ thống.
- Admin xem audit log thao tác quan trọng.
- API docs đầy đủ hơn.
- Kiểm tra lại permission, response, lỗi và biến môi trường.

## Chức Năng Chấm Công

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Tạo QR | Admin tạo QR token có hạn | `POST /attendance/qr-token` | User admin hiện tại | `QrTokenResponse`: token, expiresAt, expiresInSeconds |
| 2 | Quét QR | Nhân viên check-in/check-out | `POST /attendance/check` | token QR | `CheckAttendanceResponse`: action, attendance |
| 3 | Ca hôm nay | Nhân viên xem ca và trạng thái hôm nay | `GET /attendance/me/today` | Access token | `TodayAttendanceResponse` |
| 4 | Lịch sử của tôi | Nhân viên xem lịch sử chấm công | `GET /attendance/me` | page, limit, from, to | `AttendanceListResponse` |
| 5 | Danh sách admin | Admin xem toàn bộ chấm công | `GET /attendance` | page, limit, staffId?, status?, from, to | `AttendanceListResponse` |

## Rule Chấm Công

| Rule | Giá trị hiện tại | Ý nghĩa |
| --- | --- | --- |
| QR hết hạn | 15 phút | QR không dùng mãi mãi |
| Check-in sớm | `ATTENDANCE_EARLY_CHECK_IN_MINUTES = 60` | Có thể vào trước giờ ca |
| Grace đi trễ | `ATTENDANCE_LATE_GRACE_MINUTES = 10` | Muộn quá 10 phút mới tính trễ |
| Cửa sổ check-out | `ATTENDANCE_CHECK_OUT_WINDOW_MINUTES = 10` | Chỉ ra trong 10 phút cuối ca |
| Chống quét trùng | `ATTENDANCE_DUPLICATE_SCAN_SECONDS = 120` | Quét lại quá sớm không checkout |

## Action Chấm Công

| Action | Khi nào xảy ra | Kết quả |
| --- | --- | --- |
| `CHECK_IN` | Chưa có attendance cho ca hợp lệ | Tạo attendance, set checkIn |
| `ALREADY_CHECKED_IN` | Quét lại quá nhanh sau check-in | Không set checkOut |
| `CHECK_OUT` | Đã check-in, chưa check-out, nằm trong 10 phút cuối ca | Set checkOut |

## Audit Log

| Chức năng | Làm gì | Đầu vào | Kết quả |
| --- | --- | --- | --- |
| Ghi audit | Service ghi log sau thao tác quan trọng | action, entity, entityId, userId, oldValue, newValue, context | Tạo `AuditLog` |
| Xem audit | Admin xem log | page, limit, filter | `AuditLogsResponse` |

Các thao tác nên có audit:

- Tạo/sửa/xóa lịch làm.
- Tạo/chuyển trạng thái lịch hẹn.
- Tạo/chốt/hủy hồ sơ điều trị.
- Nhập/xuất/điều chỉnh kho.
- Tạo/hủy hóa đơn, ghi nhận thanh toán.
- Check-in/check-out.

## OpenAPI Và Docs

| Việc | Làm gì | Kết quả |
| --- | --- | --- |
| Kiểm tra `*.docs.ts` | Mỗi module có docs route | `/api-docs` hiển thị đúng |
| Kiểm tra response schema | Schema khớp response thật | FE/API docs không lệch |
| Bổ sung invoice docs | Invoice hiện có route/schema nhưng docs import chưa bật | OpenAPI đầy đủ hơn |
| Viết docs phân tích | Chia architecture/api/database/features/sprints | Dễ báo cáo |

## Hardening Checklist

| Nhóm | Cần kiểm tra |
| --- | --- |
| Auth | Refresh token, logout, revoke session, route guard |
| Permission | Role backend và frontend khớp nhau |
| Appointment | Không overlap, không đặt quá khứ |
| Treatment | DRAFT/FINALIZED/VOIDED đúng rule |
| Inventory | FEFO, không xuất quá tồn |
| Invoice | Không thanh toán vượt nợ, PayOS webhook đúng |
| Attendance | Trễ 10 phút, checkout 10 phút cuối ca |
| File upload | Dung lượng, type, quyền xem/xóa |
| Env | `DATABASE_URL`, JWT, SMTP, PayOS, MinIO |
| Docs | README, API docs, sprint docs |

## Kết Thúc Sprint Cần Có

- Chấm công chạy đúng rule.
- Audit log xem được.
- API docs không thiếu module quan trọng.
- Các luồng chính có tài liệu theo sprint.
- Typecheck/lint/build nên được chạy trước khi demo.

# Sprint 7 Plan - Attendance, Audit And Hardening

## Mục Tiêu

Sprint này hoàn thiện chấm công QR, lịch sử chấm công, audit log và phần hardening tài liệu/API. Đây cũng là sprint chứa rule vừa sửa: check-in trễ chỉ tính sau 10 phút, check-out chỉ cho quét trong 10 phút cuối ca.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Create QR token | Admin tạo mã QR chấm công | `POST /api/v1/attendance/qr-token` | access token admin | token, expiresAt, expiresInSeconds |
| 2 | Check attendance | Nhân sự quét QR để vào/ra ca | `POST /api/v1/attendance/check` | token từ QR | action `CHECK_IN`, `CHECK_OUT` hoặc `ALREADY_CHECKED_IN` |
| 3 | My today | Xem ca làm hôm nay của bản thân | `GET /api/v1/attendance/me/today` | access token staff | Danh sách ca hôm nay và attendance nếu có |
| 4 | My history | Xem lịch sử chấm công cá nhân | `GET /api/v1/attendance/me` | from, to, page, limit | Danh sách attendance của chính nhân sự |
| 5 | Admin attendance list | Admin xem chấm công toàn hệ thống | `GET /api/v1/attendance` | staffId?, status?, from, to, page, limit | Danh sách attendance có phân trang |
| 6 | Audit logs | Xem lịch sử thao tác quan trọng | `GET /api/v1/audit-logs` | page, entity?, action?, userId?, from?, to? | Danh sách audit log |
| 7 | OpenAPI hardening | Đồng bộ docs API với route/schema | `/api-docs`, `/openapi.json` | route/schema đã khai báo | Swagger dễ test và ít lệch code |
| 8 | Permission checklist | Rà lại role guard từng module | `verifyUser`, `requireRole` | role theo nghiệp vụ | API không mở nhầm quyền |

## Response Chính

```json
{
  "message": "Check-in thành công",
  "data": {
    "action": "CHECK_IN",
    "attendance": {
      "attendanceId": "uuid",
      "lateMinutes": 0,
      "status": "PRESENT",
      "checkIn": "2026-07-28T10:00:00.000Z",
      "checkOut": null
    }
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `attendances` | Check-in, check-out, lateMinutes, status |
| `staff_schedules` | Ca làm để xác định giờ vào/ra |
| `staff` | Nhân sự được chấm công |
| `audit_logs` | Ghi lại thao tác quan trọng |

## Rule Chấm Công

| Rule | Giá trị hiện tại | Ý nghĩa |
| --- | --- | --- |
| QR hết hạn | 15 phút | Token QR chỉ dùng trong thời gian ngắn |
| Check-in sớm | 60 phút trước ca | Cho phép nhân sự vào ca sớm trong giới hạn |
| Grace đi trễ | 10 phút | Sau giờ bắt đầu quá 10 phút mới tính `LATE` |
| Check-out window | 10 phút cuối ca | Chỉ được check-out từ `endTime - 10 phút` |
| Duplicate scan | 120 giây | Quét lại quá nhanh thì trả trạng thái đã check-in |

## Rule Cần Nhớ

- Mỗi staff chỉ check-in/check-out theo ca làm hợp lệ trong ngày.
- Nếu chưa đến 10 phút cuối ca thì check-out bị chặn.
- Nếu check-in trong 10 phút sau giờ bắt đầu thì `lateMinutes = 0`.
- Audit log chạy tách khỏi transaction chính khi có thể để không làm hỏng nghiệp vụ chính.
- Khoảng query attendance admin giới hạn tối đa 92 ngày.

Chi tiết cũ: [sprint-07-attendance-audit-hardening.md](./sprint-07-attendance-audit-hardening.md)

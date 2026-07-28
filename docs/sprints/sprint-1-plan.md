# Sprint 1 Plan - Auth And Access

## Mục Tiêu

Sprint này dựng phần đăng nhập và kiểm soát truy cập cơ bản cho toàn hệ thống. Sau sprint này, frontend có thể đăng nhập, lấy thông tin user hiện tại, tự refresh token và gọi các API có guard.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Register | Tạo tài khoản mới bằng email/password | `POST /api/v1/auth/register`, validate `RegisterBody` | fullName, email, password, phone? | User được tạo, trả thông tin cơ bản và trạng thái verify email |
| 2 | Verify email | Xác nhận email bằng token | `GET /api/v1/auth/verify-email` | token trên query | Email của user được đánh dấu đã xác thực |
| 3 | Resend verification | Gửi lại email xác thực | `POST /api/v1/auth/resend-verification` | email | Trả message đã xử lý yêu cầu |
| 4 | Login local | Đăng nhập bằng email/password | `POST /api/v1/auth/login`, auth limiter | email, password | Trả `accessToken`, user, đồng thời set refresh token cookie |
| 5 | Login Google | Đăng nhập bằng Google ID token | `POST /api/v1/auth/google` | idToken | Trả `accessToken`, user tương tự login local |
| 6 | Refresh token | Cấp access token mới khi access token hết hạn | `POST /api/v1/auth/refresh-token` | refresh token cookie | Trả `accessToken` mới |
| 7 | Logout | Đăng xuất phiên hiện tại | `POST /api/v1/auth/logout` | refresh token cookie | Revoke refresh token hiện tại và clear cookie |
| 8 | Change password | Đổi mật khẩu khi đã đăng nhập | `POST /api/v1/auth/change-password` | currentPassword, newPassword | Mật khẩu đổi thành công, các rule password được kiểm tra |
| 9 | List sessions | Xem các phiên đang đăng nhập | `GET /api/v1/auth/sessions` | access token | Danh sách thiết bị, IP, thời gian đăng nhập, phiên hiện tại |
| 10 | Revoke session | Xóa một phiên cụ thể | `DELETE /api/v1/auth/sessions/:sessionId` | sessionId | Phiên được revoke |
| 11 | Logout all | Đăng xuất tất cả phiên | `POST /api/v1/auth/logout-all` | access token | Tất cả refresh token của user bị revoke |
| 12 | Me | Lấy user hiện tại | `GET /api/v1/auth/me` | access token | Trả user kèm profile staff hoặc patient nếu có |

## Response Chính

```json
{
  "message": "Đăng nhập thành công",
  "data": {
    "accessToken": "eyJhbGciOi...",
    "user": {
      "id": "uuid",
      "email": "dentist@gmail.com",
      "role": "DENTIST"
    }
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `users` | Tài khoản đăng nhập, email, password hash, role, trạng thái active/verify |
| `refresh_tokens` | Lưu phiên đăng nhập bằng token hash, user agent, IP, hạn dùng, thời điểm revoke |
| `staff` | Profile nhân viên gắn với user role nhân sự |
| `patients` | Profile bệnh nhân gắn với user role patient |

## Rule Cần Nhớ

- Password phải đủ mạnh theo schema.
- Access token dùng gọi API, refresh token lưu cookie.
- API cần đăng nhập đi qua `verifyUser`.
- API cần role đi qua `requireRole`.
- Response thành công dùng dạng `{ message, data }`.
- Response lỗi dùng dạng `{ status, message, requestId, details? }`.

Chi tiết cũ: [sprint-01-auth-access.md](./sprint-01-auth-access.md)

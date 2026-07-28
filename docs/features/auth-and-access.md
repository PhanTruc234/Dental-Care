# Auth And Access Features

Nhóm này bao gồm đăng ký, đăng nhập, xác thực email, phiên đăng nhập, đổi/quên mật khẩu và phân quyền màn hình.

## Mục Tiêu Chức Năng

- Cho phép người dùng đăng ký tài khoản.
- Hỗ trợ đăng nhập local và Google.
- Xác thực email trước/sau khi đăng ký.
- Tạo access token để gọi API.
- Duy trì phiên bằng refresh token.
- Cho phép logout một phiên hoặc tất cả phiên.
- Cho phép admin quản lý user, role, trạng thái active.

## Luồng Đăng Ký

```txt
Người dùng gửi email/password/thông tin cơ bản
  -> Backend validate dữ liệu
  -> Hash password
  -> Tạo User
  -> Gửi email xác thực nếu cấu hình SMTP
  -> Trả Message/Register response
```

Điểm nghiệp vụ:

- Email nên được chuẩn hóa lowercase.
- Password không lưu trực tiếp, chỉ lưu hash.
- Nếu dùng Google login, `passwordHash` có thể null.

## Luồng Đăng Nhập

```txt
Client gửi email/password
  -> Backend kiểm tra user active
  -> So sánh password hash
  -> Tạo access token
  -> Tạo refresh token/cookie
  -> Client lưu user vào auth store
```

Response chính: `LoginResponse` gồm `accessToken` và `user`.

## Refresh Token

Khi access token hết hạn:

```txt
API trả 401
  -> axiosClient gọi /auth/refresh-token
  -> Nếu thành công: gửi lại request cũ
  -> Nếu thất bại: logout và chuyển về /login
```

Thiết kế này giúp người dùng không bị đăng xuất ngay khi access token ngắn hạn hết hạn.

## Quản Lý Phiên

Người dùng có thể:

- Xem danh sách sessions.
- Logout phiên hiện tại.
- Logout tất cả phiên.
- Thu hồi một session cụ thể.

Backend lưu session ở `RefreshToken`, có `userAgent`, `ip`, `expiresAt`, `revokedAt`.

## Quản Lý User/Admin

Admin có thể:

- Xem danh sách user.
- Xem chi tiết user.
- Cập nhật trạng thái active/inactive.
- Cập nhật role.

Đây là chức năng nhạy cảm nên route users được mount với `verifyUser` và `requireRole(Role.ADMIN)`.

## Frontend Liên Quan

| Khu vực | Vai trò |
| --- | --- |
| `features/auth` | Form login/register, Google button, user menu, auth hooks |
| `auth.store.ts` | Lưu user/session state phía client |
| `ProtectedRoute` | Chặn người chưa đăng nhập |
| `RoleRoute` | Chặn người không đủ role |
| `axiosClient` | Gửi cookie và refresh token tự động |

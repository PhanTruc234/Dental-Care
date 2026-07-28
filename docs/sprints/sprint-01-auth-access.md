# Sprint 01 - Auth And Access

Sprint này xây phần nền đăng nhập, tài khoản, phiên làm việc và bảo vệ route. Đây là sprint đầu vì các chức năng sau đều cần biết user là ai và user có quyền gì.

## Mục Tiêu Sprint

- Người dùng có thể đăng ký, đăng nhập và lấy thông tin tài khoản hiện tại.
- Backend cấp access token và refresh token.
- Client tự refresh token khi gặp `401`.
- User có thể đổi/quên mật khẩu.
- User có thể quản lý phiên đăng nhập.
- FE/BE có lớp bảo vệ route theo đăng nhập và role.

## Module Và Thành Phần

| Thành phần | Vai trò |
| --- | --- |
| `server/src/modules/auth/auth.route.ts` | Khai báo endpoint auth |
| `server/src/modules/auth/auth.controller.ts` | Nhận request và trả response |
| `server/src/modules/auth/auth.service.ts` | Xử lý đăng ký, đăng nhập, token, session |
| `server/src/modules/auth/auth.schema.ts` | Định nghĩa input/output bằng Zod |
| `server/src/shared/middlewares/auth.middleware.ts` | `verifyUser` |
| `server/src/shared/middlewares/permission.middleware.ts` | `requireRole` |
| `client/src/features/auth` | Login/Register UI, auth hooks, user menu |
| `client/src/shared/api/axiosClient.ts` | Gửi request và refresh token tự động |
| `client/src/routes/ProtectedRoute.tsx` | Chặn người chưa đăng nhập |
| `client/src/routes/RoleRoute.tsx` | Chặn người không đủ role |

## Chức Năng Theo Thứ Tự Làm

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Đăng ký tài khoản | Tạo user mới từ thông tin người dùng | `RegisterBody`, password hash, email verification | `fullName`, `email`, `password`, `phone?` | `RegisterResponse`: id, fullName, email, role, emailVerified |
| 2 | Xác thực email | Xác nhận email bằng token gửi qua mail | `VerifyEmailQuery` | Query `token` | Message: xác thực thành công/thất bại |
| 3 | Gửi lại email xác thực | Gửi lại link xác thực nếu user chưa verify | `ResendVerificationBody`, email limiter | `email` | Message: đã gửi lại email |
| 4 | Đăng nhập local | Kiểm tra email/password, tạo token | `LoginBody`, bcrypt/password util, refresh cookie | `email`, `password` | `LoginResponse`: `accessToken`, `user` |
| 5 | Đăng nhập Google | Verify Google idToken, tạo hoặc map user | `GoogleLoginBody`, Google auth library | `idToken` | `LoginResponse`: `accessToken`, `user` |
| 6 | Refresh token | Cấp access token mới từ refresh cookie | refresh limiter, refresh token table | Cookie refresh token | `{ accessToken }` |
| 7 | Lấy profile hiện tại | Trả user hiện tại và profile staff/patient nếu có | `MeResponse`, `verifyUser` | Access token/cookie | id, email, role, profile |
| 8 | Logout hiện tại | Thu hồi refresh token phiên hiện tại | refresh token revoke | Cookie/session hiện tại | Message: logout thành công |
| 9 | Quên mật khẩu | Gửi token reset password qua email | `ForgotPasswordBody`, email limiter | `email` | Message: đã gửi hướng dẫn |
| 10 | Reset password | Đổi mật khẩu bằng token reset | `ResetPasswordBody` | `token`, `newPassword` | Message: reset thành công |
| 11 | Đổi mật khẩu | User đăng nhập đổi mật khẩu | `ChangePasswordBody`, `verifyUser` | `currentPassword`, `newPassword` | Message: đổi mật khẩu thành công |
| 12 | Xem sessions | Liệt kê các phiên đăng nhập | `SessionsResponse` | Access token | Danh sách device, ip, loginAt, current |
| 13 | Logout tất cả | Revoke toàn bộ refresh token của user | `verifyUser` | Access token | Message: đã đăng xuất tất cả |
| 14 | Revoke session | Thu hồi một phiên cụ thể | `SessionIdParams` | `sessionId` | Message: đã thu hồi phiên |

## Input Chi Tiết

### RegisterBody

| Field | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `fullName` | Có | Tên người dùng, tối thiểu 2 ký tự |
| `email` | Có | Email hợp lệ, được trim/lowercase |
| `password` | Có | Mật khẩu mạnh: chữ thường, chữ hoa, số, ký tự đặc biệt |
| `phone` | Không | Số điện thoại Việt Nam dạng `0xxxxxxxxx` |

### LoginBody

| Field | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `email` | Có | Email đăng nhập |
| `password` | Có | Mật khẩu |

### Reset/Change Password

| Body | Field |
| --- | --- |
| `ForgotPasswordBody` | `email` |
| `ResetPasswordBody` | `token`, `newPassword` |
| `ChangePasswordBody` | `currentPassword`, `newPassword` |

## Response Chính

### RegisterResponse

```json
{
  "message": "Success",
  "data": {
    "id": "uuid",
    "fullName": "Nguyễn Văn A",
    "email": "user@gmail.com",
    "role": "PATIENT",
    "emailVerified": false
  }
}
```

### LoginResponse

```json
{
  "message": "Đăng nhập thành công",
  "data": {
    "accessToken": "jwt-token",
    "user": {
      "id": "uuid",
      "email": "user@gmail.com",
      "role": "ADMIN"
    }
  }
}
```

### MeResponse

```json
{
  "message": "Success",
  "data": {
    "id": "uuid",
    "email": "user@gmail.com",
    "role": "DENTIST",
    "profile": {
      "staffId": "uuid",
      "fullName": "Bác sĩ A",
      "employeeCode": "NV000002"
    }
  }
}
```

## Kết Thúc Sprint Cần Có

- Register/login chạy được.
- Access token dùng được với API cần đăng nhập.
- Refresh token hoạt động khi access token hết hạn.
- Client logout khi refresh thất bại.
- Route admin bị chặn nếu chưa login.
- RoleRoute chặn user không đúng quyền.
- Có OpenAPI docs cho auth.

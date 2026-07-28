# Authentication

Tài liệu này mô tả cách hệ thống DentalCare xác thực người dùng và bảo vệ API.

## Mục Tiêu

- Xác định người đang gọi API là ai.
- Cho phép đăng nhập bằng email/password hoặc Google.
- Duy trì phiên bằng refresh token.
- Bảo vệ endpoint theo trạng thái đăng nhập và role.

## Thành Phần Chính

| Thành phần | Vai trò |
| --- | --- |
| `accessToken` | Token ngắn hạn dùng gọi API |
| `refreshToken` | Token dài hạn lưu cookie để cấp lại access token |
| `verifyUser` | Middleware đọc token và gắn `req.user` |
| `requireRole` | Middleware kiểm tra role |
| `RefreshToken` table | Lưu hash refresh token, thiết bị, IP, revoke time |
| `axiosClient` | Tự gọi refresh token khi API trả `401` |

## Luồng Đăng Nhập

```txt
POST /api/v1/auth/login
  -> validate email/password
  -> kiểm tra user active
  -> so sánh password hash
  -> tạo access token
  -> tạo refresh token cookie
  -> trả LoginResponse
```

## Luồng Refresh Token

```txt
API trả 401
  -> client gọi POST /api/v1/auth/refresh-token
  -> backend kiểm tra refresh token cookie
  -> cấp accessToken mới
  -> client retry request cũ
```

Nếu refresh thất bại, client logout và chuyển về `/login`.

## Guard/Middleware

```txt
request
  -> verifyUser
  -> requireRole(...)
  -> validate(...)
  -> controller
```

| Middleware | Kiểm tra |
| --- | --- |
| `verifyUser` | Có token hợp lệ không |
| `requireRole` | Role có nằm trong danh sách được phép không |
| `validate` | Body/query/params có đúng schema không |

## Endpoint Chính

| Endpoint | Đầu vào | Kết quả |
| --- | --- | --- |
| `POST /auth/register` | fullName, email, password, phone? | Tạo user mới |
| `POST /auth/login` | email, password | accessToken, user |
| `POST /auth/google` | idToken | accessToken, user |
| `POST /auth/refresh-token` | refresh cookie | accessToken mới |
| `GET /auth/me` | access token | user hiện tại và profile |
| `GET /auth/sessions` | access token | danh sách phiên |
| `DELETE /auth/sessions/:sessionId` | sessionId | revoke một phiên |

## Kết Quả Response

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

## Ghi Chú

- Backend không lưu password raw, chỉ lưu hash.
- Refresh token trong DB cũng lưu hash, không lưu token gốc.
- Các route auth có rate limit để hạn chế spam login/email.

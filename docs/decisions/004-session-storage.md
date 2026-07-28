# 004 - Lưu Refresh Token Theo Session

## Quyết Định

Lưu refresh token dạng hash trong bảng `RefreshToken`, có thông tin thiết bị, IP, hạn dùng và thời điểm revoke.

## Lý Do

- Cho phép logout một phiên.
- Cho phép logout tất cả phiên.
- Có thể hiển thị danh sách thiết bị đăng nhập.
- Nếu database bị lộ, token gốc không nằm trực tiếp trong DB.

## Hệ Quả

- Login tạo thêm bản ghi refresh token.
- Refresh token cần cleanup theo hạn dùng.
- Client phải xử lý khi refresh thất bại.

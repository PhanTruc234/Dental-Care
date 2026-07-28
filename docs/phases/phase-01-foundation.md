# Phase 01 - Foundation

Giai đoạn nền tảng tập trung dựng cấu trúc hệ thống và các chức năng bắt buộc để đăng nhập, phân quyền và quản trị dữ liệu cơ bản.

## Mục Tiêu

- Có backend API chạy ổn định.
- Có frontend route/layout cơ bản.
- Có database schema ban đầu.
- Có auth, user, staff và phân quyền.
- Có danh mục nền để các phase sau sử dụng.

## Phạm Vi Chức Năng

| Nhóm | Nội dung |
| --- | --- |
| Backend core | Express app, router `/api/v1`, middleware lỗi, logger, security config |
| Auth | Register, login, Google login, email verification, refresh token |
| User/session | Me, sessions, logout, revoke token |
| Staff | Hồ sơ nhân viên, role nhân sự |
| Catalog | Specialty, service category, service, manufacturer, medicine |
| OpenAPI | Cấu hình Swagger/OpenAPI cho các module chính |
| Database | Prisma schema, migration, seed admin |

## Database Trong Phase Này

Các bảng quan trọng:

- `User`
- `RefreshToken`
- `Staff`
- `Specialty`
- `ServiceCategory`
- `Service`
- `Medicine`
- `Manufacturer`

## API/Response Cần Có

- Response success theo dạng `{ message, data }`.
- Error response theo dạng `{ status: "error", message, requestId }`.
- Login trả `accessToken` và `user`.
- List endpoint dùng paginated response nếu danh sách lớn.

## Kết Quả Mong Đợi

- Admin có thể đăng nhập.
- Có thể quản lý user/staff.
- Có dữ liệu danh mục phục vụ các phase sau.
- API trả response cùng format.
- Swagger hiển thị được các endpoint nền.

## Rủi Ro/Điểm Cần Kiểm Tra

- Secret/token không được để giá trị mặc định khi deploy.
- Refresh token phải revoke được.
- Role trên frontend và backend phải khớp.
- Seed admin không nên tạo trùng user.

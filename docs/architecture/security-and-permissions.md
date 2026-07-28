# Security And Permissions

File này phân tích bảo mật và phân quyền ở mức hệ thống. Mục tiêu là hiểu ai được làm gì, endpoint nào cần đăng nhập, và frontend/backend phối hợp ra sao.

## Role Trong Hệ Thống

| Role | Ý nghĩa | Nhóm quyền thường gặp |
| --- | --- | --- |
| `ADMIN` | Quản trị hệ thống | Toàn quyền quản lý danh mục, nhân viên, user, audit, hủy hóa đơn, xóa tệp |
| `DENTIST` | Nha sĩ | Xem lịch, bệnh nhân, điều trị, kê thuốc, xem kho/hóa đơn liên quan |
| `RECEPTIONIST` | Lễ tân/thu ngân | Tạo lịch hẹn, quản lý bệnh nhân, lập hóa đơn, ghi nhận thanh toán |
| `ASSISTANT` | Trợ lý | Xem dữ liệu vận hành, hỗ trợ kho, upload tệp điều trị |
| `PATIENT` | Bệnh nhân/người dùng portal | Đặt lịch, xem lịch hẹn cá nhân |

## Backend Bảo Vệ Endpoint

Backend thường dùng 3 lớp:

| Lớp | Vai trò |
| --- | --- |
| `verifyUser` | Kiểm tra user đã đăng nhập chưa |
| `requireRole(...)` | Kiểm tra user có role phù hợp không |
| `validate(...)` | Kiểm tra `body`, `query`, `params` bằng Zod |

Các route quản trị như users, audit logs yêu cầu `ADMIN`. Các route nhân viên thường cho `ADMIN`, `DENTIST`, `RECEPTIONIST`, `ASSISTANT`. Portal cá nhân yêu cầu `PATIENT`.

## Frontend Bảo Vệ Màn Hình

Frontend có 2 lớp chính:

| Lớp | Vai trò |
| --- | --- |
| `ProtectedRoute` | Chặn người chưa đăng nhập vào khu vực admin |
| `RoleRoute` | Chặn màn hình chỉ dành cho role cụ thể |

Ví dụ các trang như thuốc, nhà sản xuất, dịch vụ, nhân viên, audit, settings nằm trong nhánh chỉ cho `ADMIN`.

## Session Và Refresh Token

Client dùng `axiosClient` với `withCredentials: true` để gửi cookie token. Khi API trả `401`, interceptor thử gọi `/auth/refresh-token` một lần, sau đó gửi lại request cũ.

Điểm đáng chú ý:

- Các endpoint auth như login/register/refresh không tự refresh để tránh vòng lặp.
- Nếu refresh thất bại, client logout và chuyển về `/login`.
- Backend có bảng `RefreshToken` để lưu token hash, user agent, IP, hạn dùng và thời điểm revoke.

## Permission Theo Nhóm Module

| Module | Quyền đọc | Quyền ghi/sửa/xóa |
| --- | --- | --- |
| Auth | Public hoặc user hiện tại | User hiện tại, có rate limit |
| Users | Admin | Admin |
| Staff | Nhân viên đăng nhập | Admin tạo/sửa |
| Catalog | Nhân viên đăng nhập | Admin |
| Patients | Nhân viên đăng nhập | Lễ tân tạo, lâm sàng sửa, admin xóa/restore |
| Schedules | Nhân viên đăng nhập | Admin/lễ tân quản lý |
| Attendance | Nhân viên đăng nhập | Admin tạo QR, nhân viên quét QR |
| Appointments | Nhân viên đăng nhập | Admin/lễ tân thao tác trạng thái |
| Treatment | Nhân viên đăng nhập | Admin/nha sĩ ghi hồ sơ; assistant được upload |
| Inventory | Nhân viên đăng nhập | Admin/assistant nhập xuất điều chỉnh |
| Invoices | Nhân viên đăng nhập | Admin/lễ tân lập và thu tiền; admin hủy |
| Audit | Admin | Chỉ hệ thống ghi |

## Rủi Ro Cần Chú Ý Khi Triển Khai

- Cookie và CORS phải cấu hình đúng domain khi tách frontend/backend.
- Không để `JWT_SECRET`, `PAYOS_*`, SMTP credentials dùng giá trị mặc định ở production.
- Các API upload file cần giữ giới hạn dung lượng và loại file.
- Các route thanh toán webhook phải xác thực chữ ký PayOS trước khi ghi nhận tiền.

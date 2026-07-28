# Multi Tenancy / Data Scope

DentalCare hiện không triển khai multi-tenancy kiểu nhiều phòng khám dùng chung một database. Hệ thống hiện được thiết kế cho một phòng khám. Tuy nhiên vẫn có khái niệm scope dữ liệu theo role để tránh người dùng xem sai phạm vi.

## Hiện Trạng

| Nội dung | Trạng thái |
| --- | --- |
| Nhiều tenant/phòng khám | Chưa có |
| `tenantId` trong bảng | Chưa có |
| Scope theo role | Có |
| Scope nha sĩ theo staffId | Có ở appointment/schedule |
| Scope patient portal | Có ở `/me` routes |

## Data Scope Hiện Có

| Trường hợp | Rule |
| --- | --- |
| `DENTIST` xem lịch hẹn | Chỉ scope theo staffId của chính nha sĩ |
| `DENTIST` xem lịch làm | Chỉ scope theo staffId của chính nha sĩ |
| `PATIENT` dùng portal | Chỉ xem/tạo/hủy lịch của tài khoản patient |
| `ADMIN` | Xem toàn bộ dữ liệu quản trị |
| `RECEPTIONIST` | Thao tác lịch hẹn, bệnh nhân, hóa đơn theo vai trò vận hành |
| `ASSISTANT` | Hỗ trợ kho, điều trị, upload tệp theo quyền được cấp |

## Nếu Sau Này Thêm Multi-Tenant

Cần bổ sung:

- Bảng `Clinic` hoặc `Tenant`.
- Cột `tenantId` cho các bảng chính: user, staff, patient, appointment, invoice, inventory.
- Middleware `resolveTenant`.
- Policy mọi query đều filter theo `tenantId`.
- Unique constraint có thêm `tenantId`, ví dụ `(tenantId, email)`.
- Seed và migration chuyển dữ liệu cũ vào tenant mặc định.

## Lý Do Chưa Làm Ở Phiên Bản Này

- Dự án hiện tập trung vào nghiệp vụ một phòng khám.
- Thêm tenant sẽ làm schema, permission và migration phức tạp hơn.
- Với đồ án/demo, role-based scope là đủ để giải thích phân quyền dữ liệu.

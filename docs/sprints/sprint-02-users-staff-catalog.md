# Sprint 02 - Users, Staff And Catalog

Sprint này xây phần quản trị dữ liệu nền: user, nhân viên, chuyên khoa, dịch vụ, thuốc và nhà sản xuất. Đây là dữ liệu cần có trước khi đặt lịch, điều trị, lập hóa đơn hoặc quản lý kho.

## Mục Tiêu Sprint

- Admin quản lý được tài khoản và role.
- Admin tạo/sửa hồ sơ nhân viên.
- Hệ thống có danh mục chuyên khoa, dịch vụ, thuốc, nhà sản xuất.
- Frontend có các trang quản trị danh mục.

## Chức Năng Theo Thứ Tự Làm

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Danh sách user | Admin xem user theo trang/lọc | `GET /users`, `UsersResponse` | `page`, `limit`, filter nếu có | Danh sách user và meta phân trang |
| 2 | Chi tiết user | Admin xem một user | `GET /users/{userId}` | `userId` | `UserDetailResponse` |
| 3 | Đổi trạng thái user | Bật/tắt tài khoản | `PATCH /users/{userId}/status` | `userId`, status body | Message thành công |
| 4 | Đổi role user | Gán role mới | `PATCH /users/{userId}/role` | `userId`, role body | Message thành công |
| 5 | Tạo staff | Tạo hồ sơ nhân viên gắn user | `POST /staff` | Thông tin staff, role/user liên quan | `StaffDetailResponse` |
| 6 | Danh sách staff | Xem/lọc nhân viên | `GET /staff` | `page`, `limit`, `search`, role/status nếu có | `StaffListResponse` |
| 7 | Chi tiết staff | Xem hồ sơ nhân viên | `GET /staff/{staffId}` | `staffId` | `StaffDetailResponse` |
| 8 | Cập nhật staff | Sửa thông tin nhân viên | `PATCH /staff/{staffId}` | `staffId`, body cập nhật | `StaffDetailResponse` |
| 9 | Quản lý chuyên khoa | CRUD specialty | `/specialties` | name, code | `SpecialtyResponse` |
| 10 | Quản lý nhóm dịch vụ | CRUD service category | `/service-categories` | name, description | `ServiceCategoryResponse` |
| 11 | Quản lý dịch vụ | CRUD service nha khoa | `/services` | categoryId, code, name, price, duration, commissionRate | `ServiceResponse` |
| 12 | Quản lý nhà sản xuất | CRUD manufacturer | `/manufacturers` | name, country, isActive | `ManufacturerResponse` |
| 13 | Quản lý thuốc | CRUD medicine | `/medicines` | code, name, unit, manufacturerId, sellingPrice, minStock | `MedicineResponse` |

## Có Gì Trong Sprint

| Nhóm | Backend | Frontend |
| --- | --- | --- |
| User admin | `modules/user` | Trang quản trị user nếu có/hoặc API nền |
| Staff | `modules/staff` | `features/staff` |
| Specialty | `modules/specialty` | Dùng trong staff/booking |
| Service category | `modules/service-category` | `features/service-categories` |
| Service | `modules/service` | `features/services` |
| Manufacturer | `modules/manufacturer` | `features/manufacturers` |
| Medicine | `modules/medicine` | `features/medicines` |

## Input Quan Trọng

| Chức năng | Input chính |
| --- | --- |
| Staff | Họ tên, phone, gender, dob, address, role/user, specialty nếu có |
| Service | Mã dịch vụ, tên, nhóm dịch vụ, giá, thời lượng, hoa hồng, active |
| Medicine | Mã thuốc, tên thuốc, đơn vị, hãng, giá bán, ngưỡng tồn tối thiểu |
| Manufacturer | Tên, quốc gia, trạng thái active |
| Specialty | Tên chuyên khoa, mã chuyên khoa |

## Kết Quả Cần Đạt

- Admin có thể tạo nhân sự và danh mục.
- Staff có trạng thái `ACTIVE`, `INACTIVE`, `ON_LEAVE`.
- Service có `duration` để dùng khi tính slot lịch hẹn.
- Medicine có `minStock` để dùng cảnh báo tồn thấp.
- Dữ liệu danh mục không xóa bừa nếu đã có tham chiếu nghiệp vụ.

## Rule Nghiệp Vụ

- Chỉ admin được tạo/sửa/xóa danh mục quan trọng.
- Nhân viên mới nên có user tương ứng để đăng nhập.
- Thuốc/dịch vụ ngừng bán nên set inactive thay vì xóa cứng.
- Giá dịch vụ/thuốc hiện tại chỉ dùng cho thao tác mới; hóa đơn/hồ sơ cũ dùng snapshot.

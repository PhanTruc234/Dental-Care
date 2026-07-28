# Module Summary

Tài liệu này tóm tắt chức năng theo module, giữ ở mức phân tích nghiệp vụ nhưng đủ chi tiết để giải thích vai trò từng phần.

## Tổng Quan Module

| Module | Chức năng chính | Actor chính | Ghi chú |
| --- | --- | --- | --- |
| Auth | Đăng ký, đăng nhập, Google login, xác thực email, refresh token, đổi/quên mật khẩu | Public, user | Là cửa vào của hệ thống |
| Users | Quản lý user, role và trạng thái tài khoản | Admin | Nhạy cảm về quyền |
| Staff | Quản lý nhân viên, nha sĩ, lễ tân, trợ lý | Admin, staff roles | Gắn với lịch làm và chấm công |
| Specialties | Quản lý chuyên khoa nha sĩ | Admin, staff roles | Dùng cho lọc/đặt lịch |
| Service categories/services | Quản lý nhóm dịch vụ và dịch vụ nha khoa | Admin | Dùng khi đặt lịch, điều trị, hóa đơn |
| Manufacturers/medicines | Quản lý nhà sản xuất và thuốc | Admin | Là dữ liệu nền cho kho và kê đơn |
| Patients | Hồ sơ bệnh nhân, kiểm tra trùng, xóa mềm/khôi phục | Receptionist, dentist, admin | Là trung tâm dữ liệu khám |
| Schedules | Tạo ca làm, tạo hàng loạt, copy lịch | Admin, receptionist | Là nền cho đặt lịch và chấm công |
| Attendance | QR chấm công, check-in/check-out, lịch sử | Admin, staff roles | Có rule đi trễ và cửa sổ check-out |
| Appointments | Lịch hẹn, slot trống, xác nhận, check-in, hoàn tất, vắng, hủy, đổi lịch | Receptionist, staff roles | Kết nối bệnh nhân với nha sĩ |
| Portal/Public | Luồng người dùng/khách đặt lịch | Patient, guest | Public cho khách, portal cho tài khoản đã đăng nhập |
| Treatment | Hồ sơ điều trị, dịch vụ, đơn thuốc, chốt/hủy hồ sơ, upload tệp | Dentist, assistant, admin | Khi finalize có liên quan tồn kho thuốc |
| Inventory | Nhập, xuất, điều chỉnh, cảnh báo tồn thấp/gần hết hạn | Admin, assistant | Quản lý số lượng theo lô |
| Invoices | Tạo hóa đơn từ điều trị hoặc bán lẻ, ghi nhận thanh toán, PayOS, PDF | Receptionist, admin | Nằm ở cuối luồng khám/thu tiền |
| Audit | Nhật ký thao tác | Admin | Hỗ trợ kiểm tra lịch sử thay đổi |

## Nhóm Module Theo Nghiệp Vụ

### Nhóm nền tảng

- Auth
- Users
- Staff
- Role/permission
- Audit

Nhóm này giúp hệ thống có tài khoản, phân quyền, nhân sự và khả năng truy vết.

### Nhóm danh mục

- Specialties
- Service categories
- Services
- Manufacturers
- Medicines

Nhóm này cung cấp dữ liệu nền. Nếu thiếu danh mục, các luồng appointment, treatment, inventory, invoice sẽ khó chạy đầy đủ.

### Nhóm vận hành phòng khám

- Patients
- Schedules
- Appointments
- Attendance

Nhóm này xử lý hoạt động hằng ngày: có bệnh nhân, có ca làm, có lịch khám, có chấm công.

### Nhóm lâm sàng

- Treatment records
- Treatment items
- Prescriptions
- Attachments

Nhóm này ghi lại quá trình khám và điều trị. Đây là nơi phát sinh dữ liệu chuyên môn nha khoa.

### Nhóm kinh doanh

- Inventory
- Invoices
- Payments
- Payment links
- Invoice PDF

Nhóm này xử lý thuốc, kho, tiền và chứng từ.

## Mức Độ Hoàn Thiện Theo Quan Sát

| Mảng | Nhận xét |
| --- | --- |
| Auth/session | Có khá đầy đủ local, Google, refresh, session |
| Clinic operation | Có route và UI chính cho lịch, bệnh nhân, ca làm |
| Treatment | Có nhiều nghiệp vụ nâng cao như dị ứng, upload, finalize |
| Inventory | Có FEFO, cảnh báo tồn thấp/gần hết hạn |
| Invoice/payment | Có PayOS, payment, PDF, cancel rule |
| OpenAPI | Nhiều module đã có docs; invoice cần bổ sung docs/import nếu muốn đầy đủ |
| Reports/settings | Frontend còn placeholder |

## Nhận Xét Nhanh

- Module lâm sàng gồm patients, appointments, treatment.
- Module vận hành gồm schedules, attendance, staff, audit.
- Module kinh doanh gồm inventory, invoices, payments.
- Module danh mục cung cấp dữ liệu nền cho các luồng còn lại.

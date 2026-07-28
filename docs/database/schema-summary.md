# Database Schema Summary

Database được mô tả bằng Prisma trong `server/prisma/schema.prisma`. Các model chia thành vài nhóm nghiệp vụ chính.

## Nhóm Tài Khoản Và Nhân Sự

| Model | Ý nghĩa | Ghi chú |
| --- | --- | --- |
| `User` | Tài khoản đăng nhập, role, trạng thái email | Có local/Google auth, active/deleted flag |
| `RefreshToken` | Phiên đăng nhập/refresh token | Lưu hash token, user agent, IP, revoke time |
| `Staff` | Hồ sơ nhân viên gắn với user | Có employee code, phone, status |
| `Specialty` | Chuyên khoa | Dùng cho nha sĩ |
| `StaffSpecialty` | Bảng nối nhân viên và chuyên khoa | Many-to-many |
| `Salary` | Lương cơ bản theo thời điểm | Lưu lịch sử tăng lương |
| `Payroll` | Bảng lương | Có trạng thái draft/confirmed/paid |
| `Attendance` | Chấm công theo ca | Gắn staff và schedule |
| `StaffSchedule` | Lịch làm việc/ca làm | Nền cho appointment và attendance |

Điểm thiết kế:

- `Staff` tách khỏi `User` để user auth không bị trộn với hồ sơ nhân viên.
- `StaffSchedule` unique theo staff/ngày/ca để tránh trùng lịch làm.
- `Attendance` unique theo `scheduleId` để một ca chỉ có một bản ghi chấm công.

## Nhóm Bệnh Nhân Và Lịch Hẹn

| Model | Ý nghĩa | Ghi chú |
| --- | --- | --- |
| `Patient` | Hồ sơ bệnh nhân | Có soft delete, allergy, note |
| `Appointment` | Lịch hẹn khám | Gắn patient, dentist, schedule, service |
| `AuditLog` | Log thao tác | Ghi entity/entityId, oldValue/newValue |

Điểm thiết kế:

- `Patient.deletedAt` giúp không xóa cứng hồ sơ y tế.
- `Appointment` lưu `duration`, `scheduledAt`, `status` để xử lý slot.
- `Appointment` có index theo dentist/time và status/time để lọc lịch.

## Nhóm Điều Trị

| Model | Ý nghĩa | Ghi chú |
| --- | --- | --- |
| `TreatmentRecord` | Hồ sơ điều trị | DRAFT/FINALIZED/VOIDED |
| `TreatmentItem` | Dịch vụ trong hồ sơ điều trị | Snapshot tên, mã, giá, commission |
| `Prescription` | Thuốc kê trong hồ sơ | Snapshot thuốc và giá bán |
| `MedicalAttachment` | Tệp đính kèm | Metadata file, file thật nằm ở storage |

Điểm thiết kế:

- Treatment có thể gắn appointment hoặc không.
- `TreatmentRecord.appointmentId` unique để một lịch hẹn không sinh nhiều hồ sơ.
- Snapshot giá/tên giúp dữ liệu cũ không thay đổi khi danh mục đổi.

## Nhóm Danh Mục, Kho Và Hóa Đơn

| Model | Ý nghĩa | Ghi chú |
| --- | --- | --- |
| `ServiceCategory`, `Service` | Danh mục dịch vụ nha khoa | Service có giá, duration, commission |
| `Medicine`, `Manufacturer` | Thuốc và nhà sản xuất | Medicine có minStock, sellingPrice |
| `MedicineBatch` | Lô thuốc | Có lot number, expiry date, remaining quantity |
| `StockTransaction` | Giao dịch nhập/xuất/điều chỉnh kho | Nhật ký biến động tồn |
| `Invoice`, `InvoiceItem` | Hóa đơn và dòng hóa đơn | Dòng hóa đơn snapshot item |
| `Payment`, `PaymentLink` | Thanh toán và link PayOS | Một invoice có nhiều payment/link |
| `InvoiceCounter` | Bộ đếm mã hóa đơn | Dùng cấp số hóa đơn |

Điểm thiết kế:

- Kho quản lý theo lô để xuất FEFO và cảnh báo gần hết hạn.
- Hóa đơn không cascade delete theo hồ sơ điều trị vì là chứng từ tài chính.
- `PaymentLink.orderCode` unique để đối soát PayOS.

## Enum Quan Trọng

| Enum | Giá trị chính | Dùng cho |
| --- | --- | --- |
| `Role` | ADMIN, DENTIST, RECEPTIONIST, ASSISTANT, PATIENT | Phân quyền user |
| `StaffStatus` | ACTIVE, INACTIVE, ON_LEAVE | Trạng thái nhân viên |
| `AttendanceStatus` | PRESENT, LATE, ABSENT | Trạng thái chấm công |
| `AppointmentStatus` | PENDING, CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED, NO_SHOW | Vòng đời lịch hẹn |
| `TreatmentStatus` | DRAFT, FINALIZED, VOIDED | Vòng đời hồ sơ điều trị |
| `InvoiceStatus` | UNPAID, PARTIALLY_PAID, PAID, CANCELLED | Trạng thái hóa đơn |
| `PaymentMethod` | CASH, TRANSFER, CARD, PAYOS | Phương thức thanh toán |
| `StockTransactionType` | IMPORT, EXPORT, ADJUSTMENT | Biến động kho |

## Các Bảng Trung Tâm Khi Giải Thích

Nếu cần trình bày nhanh, nên tập trung vào các bảng:

- `User`, `Staff`, `Patient`
- `StaffSchedule`, `Appointment`, `Attendance`
- `TreatmentRecord`, `TreatmentItem`, `Prescription`
- `Medicine`, `MedicineBatch`, `StockTransaction`
- `Invoice`, `InvoiceItem`, `Payment`, `PaymentLink`

Các bảng này tạo thành phần lõi của hệ thống phòng khám.

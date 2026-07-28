# Database Relationships

File này phân tích quan hệ chính giữa các bảng. Đây là phần nên dùng khi giải thích ERD hoặc kiến trúc dữ liệu.

## User, Staff, Patient

```txt
User 1--0..1 Staff
User 1--0..1 Patient
User 1--n RefreshToken
```

- `User` là tài khoản đăng nhập.
- `Staff` là hồ sơ nhân viên, chỉ tồn tại cho tài khoản nhân sự.
- `Patient` có thể có hoặc không gắn với user. Khách đặt lịch có thể được tạo hồ sơ bệnh nhân trước, sau đó mới liên kết tài khoản.
- `RefreshToken` lưu nhiều phiên đăng nhập của cùng user.

## Staff Và Lịch Làm

```txt
Staff 1--n StaffSchedule
StaffSchedule 1--0..1 Attendance
StaffSchedule 1--n Appointment
```

- Một nhân viên có nhiều ca làm.
- Mỗi ca có tối đa một bản ghi chấm công.
- Appointment gắn với schedule để biết lịch nằm trong ca nào.
- `StaffSchedule` có unique `(staffId, workDate, shift)` để tránh tạo trùng ca.

## Patient, Appointment, Treatment

```txt
Patient 1--n Appointment
Patient 1--n TreatmentRecord
Appointment 1--0..1 TreatmentRecord
Staff(DENTIST) 1--n Appointment
Staff(DENTIST) 1--n TreatmentRecord
```

- Bệnh nhân có thể đặt nhiều lịch hẹn.
- Một lịch hẹn có thể sinh một hồ sơ điều trị.
- Hồ sơ điều trị cũng có thể không gắn lịch hẹn nếu là khám vãng lai.
- Nha sĩ là `Staff` được gắn vào appointment và treatment record.

## Treatment, Prescription, Attachment

```txt
TreatmentRecord 1--n TreatmentItem
TreatmentRecord 1--n Prescription
TreatmentRecord 1--n MedicalAttachment
Service 1--n TreatmentItem
Medicine 1--n Prescription
```

- `TreatmentItem` snapshot tên dịch vụ, mã dịch vụ, giá, hoa hồng tại thời điểm điều trị.
- `Prescription` snapshot tên thuốc, mã thuốc, giá bán tại thời điểm kê.
- `MedicalAttachment` lưu metadata file, file thật nằm ở storage/MinIO.

## Medicine, Batch, StockTransaction

```txt
Medicine 1--n MedicineBatch
MedicineBatch 1--n StockTransaction
Medicine 1--n StockTransaction
Staff 1--n StockTransaction
```

- Thuốc không chỉ lưu tổng tồn; tồn được quản lý theo lô.
- `MedicineBatch.quantityRemaining` là số lượng còn lại của lô.
- `StockTransaction` là nhật ký biến động, phục vụ trace nhập/xuất/điều chỉnh.

## Invoice Và Payment

```txt
Patient 1--n Invoice
TreatmentRecord 1--0..1 Invoice
Invoice 1--n InvoiceItem
Invoice 1--n Payment
Invoice 1--n PaymentLink
Payment 1--0..1 PaymentLink
```

- Hóa đơn có thể sinh từ treatment hoặc bán lẻ.
- Hóa đơn từ treatment gắn `treatmentRecordId`; hóa đơn bán lẻ để null.
- Một invoice có nhiều item và nhiều lần thanh toán.
- Payment link PayOS có thể gắn payment khi thanh toán thành công.

## Audit Log

```txt
User 1--n AuditLog
AuditLog -> entity/entityId
```

Audit log không dùng foreign key cứng đến từng bảng nghiệp vụ. Nó lưu `entity` và `entityId` để ghi lại thao tác với nhiều loại đối tượng khác nhau.

## Điểm Thiết Kế Đáng Chú Ý

- Nhiều dữ liệu y tế/tài chính ưu tiên xóa mềm hoặc khóa trạng thái thay vì xóa cứng.
- Các giá trị tiền trong treatment/invoice dùng snapshot để hóa đơn cũ không đổi khi giá hiện tại thay đổi.
- Các bảng nghiệp vụ có nhiều index theo ngày, trạng thái, staff/patient để phục vụ lọc danh sách.
- Relation tài chính không cascade theo treatment vì chứng từ tiền không nên mất theo hồ sơ điều trị.

# Sprint 04 - Treatment

Sprint này xây hồ sơ điều trị: bác sĩ ghi nhận khám, thêm dịch vụ, kê thuốc, upload file và chốt hồ sơ.

## Mục Tiêu Sprint

- Nha sĩ tạo được hồ sơ điều trị cho bệnh nhân.
- Hồ sơ có thể gắn lịch hẹn hoặc khám vãng lai.
- Nha sĩ thêm dịch vụ điều trị và kê thuốc.
- Hệ thống cảnh báo dị ứng thuốc.
- Hồ sơ có thể upload ảnh/X-quang/PDF.
- Khi chốt hồ sơ, dữ liệu bị khóa để chuẩn bị lập hóa đơn.

## Chức Năng Theo Thứ Tự Làm

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Tạo hồ sơ | Tạo treatment record DRAFT | `POST /treatments` | patientId, dentistId?, appointmentId?, diagnosis, treatmentPlan, note, treatedAt? | `RecordResponse` |
| 2 | Danh sách hồ sơ | Lọc/tìm hồ sơ điều trị | `GET /treatments` | page, limit, search, patientId, dentistId, status, from, to, withoutInvoice | `RecordsResponse` |
| 3 | Chi tiết hồ sơ | Xem record, patient, dentist, items, prescriptions, attachments | `GET /treatments/{id}` | treatmentRecordId | `RecordResponse` |
| 4 | Cập nhật hồ sơ | Sửa diagnosis/plan/note khi còn DRAFT | `PATCH /treatments/{id}` | params + body update | `RecordResponse` |
| 5 | Thêm dịch vụ | Thêm treatment item và snapshot giá | `POST /treatments/{id}/items` | serviceId, quantity | `RecordResponse` |
| 6 | Xóa dịch vụ | Xóa item khi còn DRAFT | `DELETE /treatments/{id}/items/{itemId}` | treatmentRecordId, treatmentItemId | `RecordResponse` |
| 7 | Kê thuốc | Thêm prescription và snapshot thuốc | `POST /treatments/{id}/prescriptions` | medicineId, quantity, dosage, instruction?, confirmAllergy? | `RecordResponse` hoặc lỗi 409 |
| 8 | Xóa thuốc | Xóa prescription khi còn DRAFT | `DELETE /treatments/{id}/prescriptions/{prescriptionId}` | ids | `RecordResponse` |
| 9 | Upload file | Upload ảnh/PDF/X-quang vào hồ sơ | `POST /treatments/{id}/attachments` | multipart `file`, `type` | Message/metadata |
| 10 | Lấy link file | Tạo presigned URL xem file | `GET /treatments/attachments/{attachmentId}/url` | attachmentId | `AttachmentUrlResponse` |
| 11 | Xóa file | Admin xóa attachment | `DELETE /treatments/attachments/{attachmentId}` | attachmentId | Message |
| 12 | Chốt hồ sơ | Chuyển DRAFT -> FINALIZED và trừ kho thuốc | `POST /treatments/{id}/finalize` | treatmentRecordId | `RecordResponse` |
| 13 | Hủy hồ sơ | Chuyển hồ sơ sang VOIDED | `POST /treatments/{id}/void` | treatmentRecordId, reason | `RecordResponse` |

## Input Quan Trọng

| Body | Field chính |
| --- | --- |
| `CreateRecordBody` | `patientId`, `dentistId?`, `appointmentId?`, `diagnosis?`, `treatmentPlan?`, `note?`, `treatedAt?` |
| `UpdateRecordBody` | `diagnosis?`, `treatmentPlan?`, `note?`, `treatedAt?` |
| `AddItemBody` | `serviceId`, `quantity` |
| `AddPrescriptionBody` | `medicineId`, `quantity`, `dosage`, `instruction?`, `confirmAllergy?` |
| `UploadAttachmentBody` | `type`: XRAY/PHOTO/PDF/OTHER |
| `VoidBody` | `reason` |

## Kết Quả/Response Chính

`RecordResponse` trả hồ sơ gồm:

- `treatmentRecordId`
- `status`
- `appointmentId`
- `diagnosis`, `treatmentPlan`, `note`
- `patient`
- `dentist`
- `items`
- `prescriptions`
- `attachments`

## Rule Cần Đúng

- Người điều trị phải là staff có role `DENTIST`.
- Nếu hồ sơ gắn appointment thì appointment phải đúng bệnh nhân.
- Appointment đã hủy không tạo hồ sơ điều trị.
- Appointment tương lai chưa được tạo hồ sơ nếu chưa hoàn tất.
- Hồ sơ `DRAFT` mới sửa được.
- Hồ sơ `FINALIZED` không sửa item/prescription.
- Kê thuốc gặp dị ứng trả conflict `ALLERGY_WARNING` trừ khi có `confirmAllergy=true`.
- Finalize trừ kho thuốc theo FEFO.

## Kết Thúc Sprint Cần Có

- Trang danh sách và chi tiết treatment chạy được.
- Bác sĩ tạo/sửa hồ sơ DRAFT.
- Add service/prescription hoạt động.
- Cảnh báo dị ứng có response rõ.
- Upload và xem file hoạt động.
- Finalize khóa hồ sơ và chuẩn bị cho invoice.

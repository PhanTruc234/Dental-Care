# Sprint 4 Plan - Treatment

## Mục Tiêu

Sprint này làm hồ sơ điều trị sau khi bệnh nhân đã có lịch hẹn. Bác sĩ tạo record, thêm dịch vụ điều trị, kê thuốc, đính kèm file và finalize để chốt hồ sơ.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | List treatment records | Xem danh sách hồ sơ điều trị | `GET /api/v1/treatments` | page, patientId, dentistId, status, from, to, withoutInvoice | Danh sách có phân trang |
| 2 | Create record | Bác sĩ tạo hồ sơ điều trị | `POST /api/v1/treatments` | patientId, dentistId, appointmentId?, diagnosis?, notes? | Treatment record trạng thái `DRAFT` |
| 3 | Get/update record | Xem hoặc chỉnh thông tin hồ sơ | `GET/PATCH /api/v1/treatments/:treatmentRecordId` | treatmentRecordId, diagnosis, notes | Chi tiết hồ sơ |
| 4 | Add treatment item | Thêm dịch vụ đã thực hiện | `POST /api/v1/treatments/:treatmentRecordId/items` | serviceId, quantity, unitPrice? | Treatment item mới |
| 5 | Remove treatment item | Xóa một dòng dịch vụ khi record còn draft | `DELETE /api/v1/treatments/:treatmentRecordId/items/:treatmentItemId` | treatmentItemId | Dòng dịch vụ bị xóa |
| 6 | Add prescription | Kê thuốc cho hồ sơ | `POST /api/v1/treatments/:treatmentRecordId/prescriptions` | medicineId, quantity, dosage?, instruction? | Prescription mới |
| 7 | Remove prescription | Xóa dòng thuốc khi record còn draft | `DELETE /api/v1/treatments/:treatmentRecordId/prescriptions/:prescriptionId` | prescriptionId | Dòng thuốc bị xóa |
| 8 | Upload attachment | Upload file y tế cho hồ sơ | `POST /api/v1/treatments/:treatmentRecordId/attachments` | file, type | Attachment được lưu storage |
| 9 | Attachment URL/delete | Lấy URL file hoặc xóa file | `GET /api/v1/treatments/attachments/:attachmentId/url`, `DELETE /api/v1/treatments/attachments/:attachmentId` | attachmentId | URL tạm thời hoặc message xóa |
| 10 | Finalize record | Chốt hồ sơ điều trị | `POST /api/v1/treatments/:treatmentRecordId/finalize` | treatmentRecordId | Record chuyển `FINALIZED`, thuốc được trừ kho FEFO nếu có |
| 11 | Void record | Admin hủy hồ sơ đã tạo | `POST /api/v1/treatments/:treatmentRecordId/void` | reason | Record chuyển `VOIDED` |

## Response Chính

```json
{
  "message": "Cập nhật hồ sơ điều trị thành công",
  "data": {
    "treatmentRecordId": "uuid",
    "status": "DRAFT",
    "items": [],
    "prescriptions": [],
    "attachments": []
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `treatment_records` | Hồ sơ điều trị chính |
| `treatment_items` | Dòng dịch vụ điều trị |
| `prescriptions` | Thuốc được kê trong hồ sơ |
| `attachments` | File y tế, ảnh, tài liệu liên quan |
| `stock_transactions` | Ghi nhận trừ kho khi finalize có thuốc |

## Rule Cần Nhớ

- Khi record không còn `DRAFT`, không được tự do sửa item/prescription như draft.
- Finalize là bước nghiệp vụ quan trọng vì có thể trừ kho thuốc.
- Void cần role admin và phải có lý do.
- Attachment chỉ lưu metadata trong DB, file thật đi qua storage service.

Chi tiết cũ: [sprint-04-treatment.md](./sprint-04-treatment.md)

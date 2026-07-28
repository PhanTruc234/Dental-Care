# 006 - Lưu File Y Tế Bằng Object Storage

## Quyết Định

Dùng storage service/MinIO để lưu file đính kèm điều trị, database chỉ lưu metadata.

## Lý Do

- File ảnh, PDF, X-quang không nên lưu trực tiếp trong database.
- Dễ sinh presigned URL có hạn.
- Dễ thay storage backend sau này nếu cần.

## Dữ Liệu DB Lưu

- `attachmentId`
- `treatmentRecordId`
- `type`
- `fileName`
- `fileUrl` hoặc object key
- `uploadedAt`

## Hệ Quả

- Khi xóa attachment cần xóa cả metadata và object storage.
- API xem file nên trả URL có hạn thay vì public link dài hạn.

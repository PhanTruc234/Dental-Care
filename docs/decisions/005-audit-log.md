# 005 - Ghi Audit Log Cho Thao Tác Quan Trọng

## Quyết Định

Ghi audit log cho các thao tác thay đổi dữ liệu quan trọng như lịch hẹn, lịch làm, điều trị, kho, hóa đơn, thanh toán, chấm công.

## Lý Do

- Admin có thể truy vết ai làm gì.
- Hữu ích khi dữ liệu tiền/kho/lịch bị sai.
- Không làm hỏng transaction chính vì audit có thể ghi sau nghiệp vụ chính.

## Dữ Liệu Audit

- `action`
- `entity`
- `entityId`
- `userId`
- `oldValue`
- `newValue`
- `ip`
- `userAgent`

## Hệ Quả

- Service cần gọi `writeAudit` ở các thao tác quan trọng.
- Không nên ghi audit quá nhiều cho thao tác đọc.

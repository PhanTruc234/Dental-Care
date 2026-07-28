# Sprint 06 - Invoices And Payments

Sprint này xây phần hóa đơn, thanh toán, PayOS và PDF. Đây là sprint nối dữ liệu điều trị/kho với nghiệp vụ thu tiền.

## Mục Tiêu Sprint

- Tạo hóa đơn từ hồ sơ điều trị đã chốt.
- Tạo hóa đơn bán lẻ thuốc.
- Ghi nhận thanh toán nhiều lần.
- Cập nhật trạng thái hóa đơn theo tổng tiền đã trả.
- Tạo QR/link PayOS và đối soát thanh toán.
- Hủy hóa đơn đúng rule.
- Xuất PDF hóa đơn.

## Chức Năng Theo Thứ Tự Làm

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Tạo hóa đơn từ điều trị | Lấy item/prescription từ treatment FINALIZED | `POST /invoices/from-treatment` | treatmentRecordId, discount | `InvoiceResponse` |
| 2 | Tạo hóa đơn bán lẻ | Tạo invoice từ thuốc bán trực tiếp và trừ kho | `POST /invoices/retail` | patientId, items, discount | `InvoiceResponse` |
| 3 | Danh sách hóa đơn | Lọc theo patient/status/date | `GET /invoices` | page, limit, patientId?, status?, from?, to? | `InvoicesResponse` |
| 4 | Chi tiết hóa đơn | Xem invoice, items, payments | `GET /invoices/{invoiceId}` | invoiceId | `InvoiceResponse` |
| 5 | Ghi nhận thanh toán | Tạo payment và tính lại status | `POST /invoices/{invoiceId}/payments` | amount, method, note? | `InvoiceResponse` |
| 6 | Tạo PayOS link | Tạo QR/link thanh toán còn nợ | `POST /invoices/{invoiceId}/payment-link` | amount? | `PaymentLinkResponse` |
| 7 | PayOS webhook | Nhận callback từ PayOS | `POST /public/payos/webhook` | body PayOS | Ghi payment nếu paid |
| 8 | Đối soát PayOS | Query PayOS để cập nhật link pending | `POST /invoices/{invoiceId}/reconcile-payment` | invoiceId | invoice + payosStatus |
| 9 | Xuất PDF | Trả file PDF hóa đơn | `GET /invoices/{invoiceId}/pdf` | invoiceId | PDF/buffer |
| 10 | Hủy hóa đơn | Hủy nếu chưa có thanh toán | `POST /invoices/{invoiceId}/cancel` | invoiceId, reason | `InvoiceResponse` |

## Input Quan Trọng

| Body | Field chính |
| --- | --- |
| `CreateFromTreatmentBody` | `treatmentRecordId`, `discount` |
| `CreateRetailBody` | `patientId`, `items[]`, `discount` |
| `RecordPaymentBody` | `amount`, `method`, `note?` |
| `CreatePaymentLinkBody` | `amount?` |
| `CancelInvoiceBody` | `reason` |
| `ListInvoicesQuery` | `page`, `limit`, `patientId?`, `status?`, `from?`, `to?` |

## Invoice Status

```txt
paid = 0              -> UNPAID
0 < paid < final      -> PARTIALLY_PAID
paid >= final         -> PAID
hủy hợp lệ            -> CANCELLED
```

Trạng thái không nhập tay trực tiếp mà được tính lại từ tổng payment.

## Rule Cần Đúng

- Chỉ tạo invoice từ treatment `FINALIZED`.
- Một treatment chỉ được có một invoice.
- Hóa đơn bán lẻ phải trừ kho ngay.
- Discount không được vượt tổng tiền.
- Payment không được vượt số còn nợ.
- Invoice đã `PAID` không tạo payment link mới.
- Invoice đã có payment không hủy trực tiếp.
- Hủy retail invoice chưa có payment thì hoàn kho.
- PayOS link pending còn hạn và cùng amount có thể được dùng lại.

## Kết Quả/Response Chính

### InvoiceResponse

Gồm:

- `invoiceId`
- `invoiceNo`
- `patient`
- `status`
- `totalAmount`
- `discount`
- `finalAmount`
- `items`
- `payments`
- `paymentLinks` nếu có

### PaymentLinkResponse

Gồm:

- `reused`
- `orderCode`
- `amount`
- `checkoutUrl`
- `qrCode`
- `expiresAt`

## Kết Thúc Sprint Cần Có

- Lập hóa đơn từ treatment và bán lẻ được.
- Retail invoice trừ kho đúng.
- Thanh toán cập nhật status đúng.
- PayOS QR/link hoạt động.
- Invoice PDF lấy được.
- Admin hủy hóa đơn đúng rule.

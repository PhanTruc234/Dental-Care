# Schema Sprint 6 - Invoices And Payments

Sprint này thêm hóa đơn, dòng hóa đơn, thanh toán và link PayOS.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `invoices` | Hóa đơn | invoiceNo, patientId, treatmentRecordId, totalAmount, discount, finalAmount, status |
| `invoice_items` | Dòng hóa đơn | itemType, serviceName, medicineName, quantity, unitPrice, subtotal |
| `payments` | Lần thanh toán | invoiceId, amount, method, receivedById, paidAt |
| `payment_links` | Link/QR PayOS | invoiceId, orderCode, amount, status, checkoutUrl, qrCode, expiresAt |
| `invoice_counter` | Cấp số hóa đơn | date/key, sequence |

## Quan Hệ

```txt
Patient 1--n Invoice
TreatmentRecord 1--0..1 Invoice
Invoice 1--n InvoiceItem
Invoice 1--n Payment
Invoice 1--n PaymentLink
Payment 1--0..1 PaymentLink
```

## Kết Quả Sprint

- Hóa đơn từ treatment hoặc bán lẻ.
- Thanh toán nhiều lần.
- Trạng thái invoice tính từ tổng payment.
- PayOS link lưu để webhook/đối soát.

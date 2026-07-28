# Sprint 6 Plan - Invoices And Payments

## Mục Tiêu

Sprint này làm hóa đơn và thanh toán. Hệ thống cần lập hóa đơn từ hồ sơ điều trị, lập hóa đơn bán lẻ, ghi nhận thanh toán, tạo link PayOS và sinh PDF hóa đơn.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | List invoices | Xem danh sách hóa đơn | `GET /api/v1/invoices` | page, patientId?, status?, from?, to? | Danh sách hóa đơn có phân trang |
| 2 | Create from treatment | Lập hóa đơn từ hồ sơ đã finalize | `POST /api/v1/invoices/from-treatment` | treatmentRecordId, discount? | Invoice `UNPAID` với item từ treatment |
| 3 | Create retail invoice | Bán thuốc lẻ và lập hóa đơn | `POST /api/v1/invoices/retail` | patientId, discount?, items[{medicineId, quantity}] | Invoice bán lẻ, thuốc bị trừ kho FEFO |
| 4 | Get invoice detail | Xem chi tiết hóa đơn | `GET /api/v1/invoices/:invoiceId` | invoiceId | Invoice kèm items, payments, paid, remaining |
| 5 | Record payment | Ghi nhận thanh toán thủ công | `POST /api/v1/invoices/:invoiceId/payments` | amount, method, note? | Payment mới, invoice đổi trạng thái |
| 6 | Create PayOS link | Tạo link/QR thanh toán | `POST /api/v1/invoices/:invoiceId/payment-link` | amount? | orderCode, checkoutUrl, qrCode, expiresAt |
| 7 | PayOS webhook | Nhận kết quả thanh toán từ PayOS | `POST /api/v1/public/payos/webhook` | payload PayOS | Payment được ghi nhận nếu thanh toán thành công |
| 8 | Reconcile PayOS | Kiểm tra lại link đang pending | `POST /api/v1/invoices/:invoiceId/reconcile-payment` | invoiceId | Đồng bộ trạng thái PayOS về invoice |
| 9 | Invoice PDF | Lấy file PDF hóa đơn | `GET /api/v1/invoices/:invoiceId/pdf` | invoiceId | Trả file PDF, hoặc render nếu chưa có |
| 10 | Cancel invoice | Admin hủy hóa đơn | `POST /api/v1/invoices/:invoiceId/cancel` | reason | Invoice `CANCELLED`, pending link bị hủy, có thể hoàn kho bán lẻ |

## Response Chính

```json
{
  "message": "Đã lập hoá đơn",
  "data": {
    "invoice": {
      "invoiceId": "uuid",
      "invoiceNo": "INV-2026-0001",
      "status": "UNPAID",
      "finalAmount": 500000,
      "paid": 0,
      "remaining": 500000
    }
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `invoices` | Hóa đơn chính, trạng thái, tổng tiền, PDF key |
| `invoice_items` | Dòng dịch vụ/thuốc trên hóa đơn |
| `payments` | Lịch sử thanh toán |
| `payment_links` | Link PayOS, orderCode, trạng thái |
| `invoice_counters` | Cấp số hóa đơn theo năm |
| `stock_transactions` | Trừ/hoàn kho khi bán lẻ hoặc hủy hóa đơn |

## Rule Cần Nhớ

- Hóa đơn từ treatment chỉ tạo khi treatment đã `FINALIZED`.
- Hóa đơn bán lẻ trừ kho thuốc theo FEFO.
- Thanh toán thủ công chỉ nhận `CASH`, `TRANSFER`, `CARD`; `PAYOS` ghi qua webhook/reconcile.
- Khi hóa đơn đủ tiền thì trạng thái thành `PAID` và có thể sinh PDF.
- Hủy hóa đơn cần lý do và không nên mất lịch sử payment.

Chi tiết cũ: [sprint-06-invoices-payments.md](./sprint-06-invoices-payments.md)

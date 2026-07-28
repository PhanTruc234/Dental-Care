# 007 - Tích Hợp PayOS Cho Thanh Toán Online

## Quyết Định

Dùng PayOS để tạo QR/link thanh toán cho hóa đơn.

## Lý Do

- Phù hợp luồng thanh toán QR ở Việt Nam.
- Có webhook để xác nhận thanh toán.
- Có thể đối soát thủ công khi webhook chưa về.

## Luồng

```txt
Invoice UNPAID/PARTIALLY_PAID
  -> tạo payment link
  -> trả checkoutUrl/qrCode
  -> PayOS webhook báo paid
  -> tạo Payment method PAYOS
  -> recompute invoice status
```

## Hệ Quả

- Cần lưu `PaymentLink` với `orderCode`, `amount`, `status`, `expiresAt`.
- Webhook phải verify chữ ký trước khi ghi nhận tiền.
- Nếu link pending còn hạn và cùng amount thì có thể reuse.

# Phase 03 - Business Operations

Giai đoạn này tập trung vào kho, hóa đơn, thanh toán và chấm công.

## Mục Tiêu

- Theo dõi tồn kho thuốc theo lô.
- Kê thuốc và bán thuốc có trừ kho.
- Lập hóa đơn từ điều trị hoặc bán lẻ.
- Ghi nhận thanh toán nhiều phương thức.
- Tạo link/QR PayOS và đối soát.
- Nhân viên chấm công theo ca.

## Phạm Vi Chức Năng

| Nhóm | Nội dung |
| --- | --- |
| Treatment advanced | Thêm dịch vụ, kê thuốc, upload tệp, finalize/void |
| Inventory | Import, export, adjust, low stock, near expiry, transactions |
| Invoice | Create from treatment, retail invoice, cancel invoice |
| Payment | Record payment, recompute status, PayOS link, webhook/reconcile |
| PDF | Xuất hóa đơn PDF khi cần |
| Attendance | QR token, check-in/check-out, lịch sử, admin list |
| Audit | Ghi log cho kho, hóa đơn, thanh toán, chấm công |

## Luồng Chính

```txt
Treatment finalized
  -> Trừ kho thuốc prescription theo FEFO
  -> Lập invoice từ treatment
  -> Ghi nhận payment hoặc tạo PayOS QR
  -> Invoice chuyển PARTIALLY_PAID/PAID
  -> Xuất PDF
```

Với bán lẻ:

```txt
Receptionist tạo retail invoice
  -> Trừ kho thuốc ngay
  -> Tạo invoice UNPAID
  -> Ghi nhận thanh toán
```

Với chấm công:

```txt
Admin tạo QR
  -> Nhân viên quét vào
  -> Hệ thống tính đúng giờ/trễ
  -> Nhân viên chỉ quét ra trong 10 phút cuối ca
```

## Rule Nghiệp Vụ

- FEFO: thuốc gần hết hạn xuất trước.
- Không xuất lô hết hạn hoặc không đủ tồn.
- Hóa đơn treatment chỉ tạo từ hồ sơ `FINALIZED`.
- Thanh toán không vượt số còn nợ.
- Hóa đơn đã có payment không hủy trực tiếp.
- Check-in muộn quá 10 phút mới tính trễ.
- Check-out chỉ trong 10 phút cuối ca.

## Database Trong Phase Này

Các bảng quan trọng:

- `MedicineBatch`
- `StockTransaction`
- `Prescription`
- `Invoice`
- `InvoiceItem`
- `Payment`
- `PaymentLink`
- `Attendance`

## Kết Quả Mong Đợi

- Phòng khám theo dõi được tồn kho.
- Có quy trình thu tiền và hóa đơn.
- Nhân viên có thể chấm công theo ca.
- Admin có log để kiểm tra thao tác.

## Rủi Ro/Điểm Cần Kiểm Tra

- Transaction trừ kho và tạo hóa đơn phải nhất quán.
- PayOS webhook cần xác thực trước khi ghi payment.
- Hủy hóa đơn bán lẻ cần hoàn kho nếu chưa có payment.
- File upload cần giới hạn dung lượng và quyền xem.

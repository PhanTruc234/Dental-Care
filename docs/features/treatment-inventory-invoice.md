# Treatment, Inventory And Invoice Features

Đây là cụm chức năng nối từ khám bệnh đến thuốc, kho và thanh toán.

## Hồ Sơ Điều Trị

Chức năng:

- Tạo hồ sơ điều trị cho bệnh nhân.
- Gắn với appointment nếu có.
- Ghi chẩn đoán, kế hoạch điều trị, ghi chú.
- Thêm dịch vụ điều trị.
- Kê đơn thuốc.
- Upload ảnh/PDF/X-quang.
- Chốt hồ sơ.
- Hủy hồ sơ nếu nhầm.

Trạng thái:

```txt
DRAFT -> FINALIZED
DRAFT/FINALIZED -> VOIDED
```

Ý nghĩa:

- `DRAFT`: còn sửa được.
- `FINALIZED`: đã chốt, không sửa item/prescription.
- `VOIDED`: hồ sơ hủy, không dùng tiếp.

## Dịch Vụ Trong Hồ Sơ

Khi thêm dịch vụ vào treatment:

- Dịch vụ phải tồn tại.
- Dịch vụ phải active.
- Hệ thống snapshot tên, mã, giá, commission rate.

Snapshot giúp hồ sơ cũ không bị đổi khi admin cập nhật giá dịch vụ hiện tại.

## Kê Đơn Thuốc

Khi thêm thuốc:

- Thuốc phải tồn tại.
- Thuốc phải active.
- Snapshot tên, mã, giá bán.
- Kiểm tra dị ứng theo thông tin bệnh nhân.
- Nếu dị ứng nghi ngờ, API trả conflict trước khi cho kê tiếp.

Khi finalize hồ sơ, thuốc trong prescription mới bị trừ kho.

## Upload Tệp Y Tế

Tệp đính kèm hỗ trợ:

- `XRAY`
- `PHOTO`
- `PDF`
- `OTHER`

File lưu ở storage/MinIO. Database chỉ lưu metadata như loại, tên file, đường dẫn object key. API lấy file dùng presigned URL có hạn.

## Kho Thuốc

Chức năng:

- Nhập lô thuốc.
- Xuất kho thủ công.
- Điều chỉnh tồn.
- Xem tồn theo thuốc.
- Xem thuốc tồn thấp.
- Xem lô gần hết hạn.
- Xem lịch sử giao dịch kho.

Rule FEFO:

```txt
Khi cần xuất N thuốc
  -> lấy các lô còn hạn, còn số lượng
  -> sort expiryDate tăng dần
  -> trừ từ lô gần hết hạn nhất
  -> ghi StockTransaction cho từng lô bị trừ
```

## Hóa Đơn

Có 2 nguồn hóa đơn:

| Nguồn | Ý nghĩa |
| --- | --- |
| From treatment | Lập hóa đơn từ hồ sơ điều trị đã chốt |
| Retail | Bán thuốc lẻ không qua hồ sơ điều trị |

Hóa đơn từ treatment lấy item dịch vụ và prescription để tạo invoice item. Hóa đơn retail tạo item từ thuốc bán lẻ và trừ kho ngay trong transaction.

## Thanh Toán

Chức năng:

- Ghi nhận thanh toán tiền mặt/chuyển khoản/thẻ.
- Tạo link/QR PayOS.
- Nhận webhook PayOS.
- Đối soát PayOS thủ công.
- Hủy hóa đơn nếu chưa có payment.
- Xuất PDF hóa đơn.

Trạng thái invoice:

```txt
UNPAID
PARTIALLY_PAID
PAID
CANCELLED
```

Khi mỗi payment được ghi nhận, hệ thống tính lại tổng đã trả để cập nhật trạng thái.

## Luồng Tổng Hợp

```txt
Treatment DRAFT
  -> thêm service/prescription
  -> finalize
  -> trừ kho prescription theo FEFO
  -> tạo invoice từ treatment
  -> ghi payment hoặc tạo PayOS QR
  -> invoice PAID
  -> xuất PDF
```

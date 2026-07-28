# Workflow Summary

Các workflow dưới đây là cách nhìn nghiệp vụ từ đầu đến cuối, không phải mô tả từng hàm.

## Luồng Đăng Nhập

```txt
User đăng nhập
  -> Auth API trả access token/user
  -> Client lưu trạng thái auth
  -> Cookie refresh token hỗ trợ refresh khi 401
  -> ProtectedRoute cho phép vào trang admin
```

Kết quả:

- User thấy đúng menu theo role.
- API có thể xác định `req.user`.
- Nếu access token hết hạn, client tự refresh trước khi logout.

## Luồng Tạo Nhân Viên Và Xếp Ca

```txt
Admin tạo user/staff
  -> Staff có role và trạng thái ACTIVE
  -> Lễ tân/admin xếp ca
  -> Schedule tạo slot cho nha sĩ hoặc ca làm cho nhân viên
  -> Ca dùng cho appointment và attendance
```

Điểm cần chú ý:

- Staff inactive/on leave không nên được xếp ca mới.
- Ca đã có appointment hoặc attendance không được xóa.

## Luồng Đặt Lịch

```txt
Chọn nha sĩ/dịch vụ/ngày
  -> Xem slot trống
  -> Tạo appointment
  -> Lễ tân xác nhận/check-in
  -> Hoàn tất, hủy hoặc đánh dấu vắng
```

Rule chính:

- Slot phải nằm trong ca làm.
- Slot không được trùng với lịch active khác.
- Dịch vụ ngừng cung cấp không được đặt.

## Luồng Khám Và Điều Trị

```txt
Bệnh nhân có lịch/hồ sơ
  -> Tạo treatment record
  -> Thêm dịch vụ điều trị
  -> Kê thuốc nếu cần
  -> Upload ảnh/tệp
  -> Finalize hồ sơ
  -> Trừ kho thuốc theo nghiệp vụ
```

Kết quả:

- Hồ sơ `DRAFT` còn chỉnh được.
- Hồ sơ `FINALIZED` bị khóa.
- Nếu kê thuốc, finalize sẽ trừ kho theo FEFO.

## Luồng Hóa Đơn

```txt
Treatment finalized hoặc bán lẻ
  -> Tạo invoice
  -> Thêm item/dịch vụ/thuốc
  -> Ghi nhận thanh toán
  -> Tạo PayOS payment link nếu thanh toán online
  -> Xuất PDF khi cần
```

Trạng thái:

```txt
UNPAID -> PARTIALLY_PAID -> PAID
UNPAID/PARTIALLY_PAID chưa có payment -> CANCELLED nếu admin hủy hợp lệ
```

## Luồng Chấm Công

```txt
Admin tạo QR
  -> Nhân viên quét QR
  -> Lần đầu là check-in
  -> Lần sau là check-out nếu nằm trong cửa sổ hợp lệ
  -> Lịch sử hiển thị theo ca
```

Rule hiện tại: check-in muộn quá 10 phút mới tính đi trễ, check-out chỉ quét trong 10 phút cuối ca.

## Luồng Kho Thuốc

```txt
Admin/assistant nhập lô
  -> MedicineBatch tăng quantityRemaining
  -> StockTransaction IMPORT
  -> Khi bán/kê thuốc finalize
  -> deductStockFEFO trừ lô gần hết hạn
  -> StockTransaction EXPORT
  -> Low-stock/near-expiry giúp cảnh báo
```

Kho là phần liên kết giữa điều trị và hóa đơn bán lẻ. Điều trị trừ kho khi finalize, bán lẻ trừ kho khi tạo invoice retail.

## Luồng Audit

```txt
User thực hiện thao tác quan trọng
  -> Service xử lý nghiệp vụ
  -> writeAudit ghi action/entity/entityId
  -> Admin xem audit logs khi cần kiểm tra
```

Audit nên tập trung ở các thao tác thay đổi dữ liệu hoặc tiền/kho/lịch.

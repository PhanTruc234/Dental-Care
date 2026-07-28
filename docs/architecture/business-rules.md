# Business Rules

File này gom các rule nghiệp vụ quan trọng đang thể hiện trong code. Đây là phần hữu ích khi thuyết trình vì nó giải thích vì sao hệ thống xử lý như vậy.

## Lịch Hẹn

| Rule | Ý nghĩa |
| --- | --- |
| Chỉ đặt lịch trong tương lai | Tránh tạo lịch hẹn đã qua |
| Lịch phải nằm trong ca làm của nha sĩ | Slot khám phụ thuộc `StaffSchedule` |
| Ca phải là của user role `DENTIST` | Tránh đặt nhầm cho lễ tân/trợ lý |
| Dịch vụ ngừng cung cấp không được đặt | Bảo toàn dữ liệu cũ nhưng không dùng cho lịch mới |
| Chống trùng lịch nha sĩ | Nếu slot overlap thì trả lỗi conflict |
| Lịch `CANCELLED` và `NO_SHOW` không tính là bận | Slot có thể dùng lại nếu lịch đã hủy hoặc bệnh nhân không đến |

State lịch hẹn:

```txt
PENDING -> CONFIRMED -> CHECKED_IN -> COMPLETED
PENDING/CONFIRMED -> CANCELLED
PENDING/CONFIRMED -> NO_SHOW
CHECKED_IN -> CANCELLED
```

## Điều Trị

| Rule | Ý nghĩa |
| --- | --- |
| Hồ sơ mới ở trạng thái `DRAFT` | DRAFT còn sửa được |
| Chỉ bác sĩ mới là người điều trị | `dentistId` phải gắn với staff có role `DENTIST` |
| Hồ sơ gắn appointment phải đúng bệnh nhân | Tránh tạo hồ sơ sai lịch |
| Appointment tương lai chưa được tạo hồ sơ | Tránh ghi điều trị trước giờ khám |
| Appointment đã có hồ sơ thì không tạo trùng | Một lịch hẹn chỉ có một hồ sơ điều trị |
| `FINALIZED` khóa hồ sơ | Sau khi chốt không sửa item/prescription |
| `VOIDED` là hủy mềm | Không xóa cứng hồ sơ điều trị |

Khi tạo hồ sơ từ appointment, hệ thống có thể tự chuyển appointment sang `COMPLETED` nếu trạng thái hiện tại phù hợp.

## Kê Thuốc Và Dị Ứng

Khi kê thuốc, hệ thống kiểm tra thông tin dị ứng của bệnh nhân với tên thuốc. Nếu nghi trùng dị ứng:

- API trả conflict với reason `ALLERGY_WARNING`.
- Người dùng có thể gửi `confirmAllergy=true` để xác nhận vẫn kê.
- Nếu vẫn kê thuốc dị ứng, hệ thống ghi audit log.

## Kho Thuốc

| Rule | Ý nghĩa |
| --- | --- |
| Thuốc quản lý theo lô | Mỗi lô có hạn dùng và số lượng còn lại |
| Xuất kho dùng FEFO | Lô gần hết hạn xuất trước |
| Không xuất lô hết hạn | Điều kiện xuất chỉ lấy lô còn hạn |
| Không cho xuất quá tồn | Nếu tổng tồn nhỏ hơn số cần, trả lỗi |
| Mọi thay đổi tồn tạo `StockTransaction` | Dễ truy vết nhập/xuất/điều chỉnh |

## Hóa Đơn Và Thanh Toán

| Rule | Ý nghĩa |
| --- | --- |
| Chỉ lập hóa đơn từ treatment `FINALIZED` | Hồ sơ chưa chốt chưa đủ cơ sở thu tiền |
| Một treatment chỉ có một hóa đơn | `treatmentRecordId` unique |
| Hóa đơn bán lẻ trừ kho ngay | Vì không đi qua prescription/finalize |
| Giảm giá không được vượt tổng tiền | Tránh final amount âm |
| Thanh toán không vượt số còn nợ | Tránh paid lớn hơn finalAmount |
| Hóa đơn có thanh toán không được hủy | Cần hóa đơn điều chỉnh thay vì hủy trực tiếp |
| Khi hóa đơn paid có thể sinh PDF | PDF là chứng từ sau khi thanh toán đủ |

Trạng thái hóa đơn được tính lại theo tổng payment:

```txt
paid = 0         -> UNPAID
0 < paid < final -> PARTIALLY_PAID
paid >= final    -> PAID
hủy hợp lệ       -> CANCELLED
```

## Chấm Công

| Rule | Ý nghĩa |
| --- | --- |
| Admin tạo QR có hạn | QR hiện tại có hạn 15 phút |
| Nhân viên phải có ca hôm nay | Không có ca thì không chấm công |
| Lần quét đầu là check-in | Tạo attendance |
| Lần quét sau là check-out | Cập nhật `checkOut` |
| Check-in muộn quá 10 phút mới tính trễ | Trong grace 10 phút vẫn đúng giờ |
| Check-out chỉ trong 10 phút cuối ca | Chặn quét ra quá sớm |
| Chống quét trùng 120 giây | Tránh double scan ngay sau check-in |

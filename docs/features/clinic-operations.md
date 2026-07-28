# Clinic Operations Features

Nhóm này là phần vận hành khám chữa bệnh: bệnh nhân, lịch làm, lịch hẹn và portal đặt lịch.

## Bệnh Nhân

Chức năng:

- Tạo hồ sơ bệnh nhân.
- Xem danh sách, tìm kiếm, lọc.
- Xem chi tiết.
- Cập nhật thông tin lâm sàng/cá nhân.
- Kiểm tra hồ sơ trùng.
- Xóa mềm và khôi phục.

Điểm phân tích:

- Hồ sơ y tế không nên xóa cứng nên có `deletedAt`.
- `fullNameSearch` hỗ trợ tìm kiếm tên đã chuẩn hóa.
- `allergy` và `note` dùng trong quá trình điều trị/kê đơn.

## Lịch Làm Nhân Viên

Chức năng:

- Tạo ca đơn.
- Tạo ca hàng loạt.
- Copy lịch từ khoảng ngày nguồn sang khoảng ngày đích.
- Cập nhật ca.
- Xóa ca nếu chưa có lịch hẹn/chấm công.
- Lọc theo nhân viên, ngày, ca, trạng thái làm việc.

Rule chính:

- Chỉ xếp ca cho staff `ACTIVE`.
- Không tạo trùng `(staffId, workDate, shift)`.
- Nha sĩ khi xem lịch chỉ thấy scope của chính mình.
- Không xóa ca đã có appointment hoặc attendance.

## Lịch Hẹn

Chức năng:

- Tạo lịch hẹn.
- Xem danh sách lịch hẹn.
- Xem slot trống.
- Xác nhận lịch.
- Check-in bệnh nhân.
- Hoàn tất lịch.
- Đánh dấu không đến.
- Hủy hoặc đổi lịch.

Rule chính:

- Chỉ chọn khung giờ trong tương lai.
- Lịch phải nằm trong ca làm của nha sĩ.
- Duration ưu tiên lấy từ dịch vụ nếu có.
- Không cho overlap với lịch active khác của cùng nha sĩ.
- Lịch hủy hoặc no-show không giữ slot.

## Portal Và Public Booking

| Nhóm | Đối tượng | Chức năng |
| --- | --- | --- |
| Public | Khách chưa đăng nhập | Xem nha sĩ, xem slot, đặt lịch |
| Portal `/me` | Patient đã đăng nhập | Xem nha sĩ, đặt lịch, xem/hủy lịch cá nhân |

Public booking cần rate limit vì là endpoint mở. Portal yêu cầu role `PATIENT`.

## Liên Kết Nghiệp Vụ

```txt
StaffSchedule
  -> tạo slot cho Dentist
  -> Appointment giữ slot khám
  -> Patient được gắn vào appointment
  -> TreatmentRecord có thể sinh từ appointment
```

Khi trình bày, có thể nói: schedule là nền, appointment là đặt chỗ, treatment là kết quả khám.

# Phase 02 - Clinic Operations

Giai đoạn này tập trung vào nghiệp vụ vận hành phòng khám: bệnh nhân, lịch làm, lịch hẹn và hồ sơ điều trị.

## Mục Tiêu

- Lễ tân quản lý được bệnh nhân và lịch hẹn.
- Admin/lễ tân xếp được lịch làm cho nhân viên/nha sĩ.
- Nha sĩ xem lịch và ghi nhận điều trị.
- Bệnh nhân/khách có luồng đặt lịch cơ bản.

## Phạm Vi Chức Năng

| Nhóm | Nội dung |
| --- | --- |
| Patients | CRUD hồ sơ, kiểm tra trùng, xóa mềm/restore |
| Schedules | Tạo ca đơn, bulk create, copy lịch, update/delete ca |
| Appointments | Tạo lịch, slot trống, trạng thái lịch, reschedule/cancel |
| Portal | Patient xem nha sĩ, đặt lịch, xem lịch của mình |
| Public booking | Khách chưa đăng nhập xem slot và đặt lịch |
| Treatment base | Tạo hồ sơ điều trị, cập nhật DRAFT |

## Luồng Chính

```txt
Admin tạo staff và ca làm
  -> Lễ tân tạo bệnh nhân
  -> Lễ tân hoặc khách đặt lịch
  -> Hệ thống kiểm tra slot
  -> Lễ tân xác nhận/check-in
  -> Nha sĩ tạo hồ sơ điều trị
```

## Rule Nghiệp Vụ

- Lịch hẹn chỉ nằm trong ca làm của nha sĩ.
- Không cho trùng slot active của cùng nha sĩ.
- Lịch có state machine rõ ràng: pending, confirmed, checked-in, completed, cancelled, no-show.
- Hồ sơ bệnh nhân dùng xóa mềm vì là dữ liệu y tế.
- Hồ sơ điều trị gắn appointment phải đúng bệnh nhân và không tạo trùng.

## Database Trong Phase Này

Các bảng quan trọng:

- `Patient`
- `StaffSchedule`
- `Appointment`
- `TreatmentRecord`
- `AuditLog`

## Kết Quả Mong Đợi

- Lễ tân quản lý được lịch hẹn.
- Nha sĩ có thể ghi nhận điều trị.
- Dữ liệu bệnh nhân, lịch hẹn và hồ sơ điều trị liên kết với nhau.
- Admin có thể xem audit cho thao tác quan trọng.

## Rủi Ro/Điểm Cần Kiểm Tra

- Chống trùng lịch phải xử lý cả ở app logic và DB constraint.
- Date/time cần thống nhất timezone.
- Portal/public booking cần rate limit để tránh spam.
- Appointment tương lai không nên cho tạo hồ sơ điều trị trước giờ khám.

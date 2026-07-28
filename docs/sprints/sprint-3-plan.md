# Sprint 3 Plan - Clinic Booking

## Mục Tiêu

Sprint này xây luồng vận hành đặt lịch: quản lý bệnh nhân, lịch làm việc nhân sự, slot trống và trạng thái lịch hẹn. Đây là nền để sprint điều trị dùng appointment làm điểm bắt đầu.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Patient list/detail | Nhân sự tìm và xem hồ sơ bệnh nhân | `GET /api/v1/patients`, `GET /api/v1/patients/:patientId` | page, search, patientId | Danh sách hoặc chi tiết bệnh nhân |
| 2 | Create patient | Lễ tân tạo bệnh nhân mới | `POST /api/v1/patients` | fullName, phone, gender?, dob?, address? | Patient mới |
| 3 | Update/delete/restore patient | Cập nhật, xóa mềm, khôi phục bệnh nhân | `PATCH/DELETE/POST /api/v1/patients/:patientId` | patientId, thông tin cập nhật | Patient đổi trạng thái hoặc thông tin |
| 4 | Check duplicates | Kiểm tra trùng bệnh nhân trước khi tạo | `GET /api/v1/patients/duplicates` | phone hoặc tên/ngày sinh | Danh sách candidate nghi trùng |
| 5 | Schedule CRUD | Quản lý lịch làm việc bác sĩ/nhân sự | `GET/POST/PATCH/DELETE /api/v1/schedules` | staffId, workDate, shift/time | Schedule detail/list |
| 6 | Bulk/copy schedules | Tạo nhanh hoặc copy lịch | `POST /api/v1/schedules/bulk`, `POST /api/v1/schedules/copy` | khoảng ngày, staffId, mẫu lịch | Nhiều schedule được tạo |
| 7 | Available slots | Tính slot trống để đặt lịch | `GET /api/v1/appointments/available-slots` | dentistId, date, duration | Danh sách slot còn trống |
| 8 | Appointment CRUD | Lễ tân tạo và xem lịch hẹn | `GET/POST /api/v1/appointments` | patientId, dentistId/scheduleId, serviceId?, scheduledAt | Appointment detail/list |
| 9 | Appointment status | Xác nhận, check-in, hoàn tất, no-show, hủy, đổi lịch | `/appointments/:appointmentId/...` | appointmentId, reason? hoặc scheduledAt mới | Trạng thái appointment thay đổi |
| 10 | Public booking | Khách đặt lịch chưa đăng nhập | `GET /api/v1/public/dentists`, `GET /api/v1/public/dentists/:dentistId/slots`, `POST /api/v1/public/appointments` | thông tin khách, slot, service? | Appointment mới cho khách |
| 11 | Patient portal booking | Bệnh nhân đã đăng nhập tự đặt/hủy lịch | `GET/POST /api/v1/me/appointments` | access token, slot, service? | Lịch hẹn của chính bệnh nhân |

## Response Chính

```json
{
  "message": "Tạo lịch hẹn thành công",
  "data": {
    "appointmentId": "uuid",
    "status": "PENDING",
    "scheduledAt": "2026-07-28T10:00:00.000Z"
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `patients` | Hồ sơ bệnh nhân |
| `staff_schedules` | Lịch làm việc của nhân sự |
| `appointments` | Lịch hẹn khám |
| `services` | Dịch vụ được chọn khi đặt lịch |
| `staff` | Bác sĩ/nhân sự nhận lịch |

## Rule Cần Nhớ

- Appointment phải gắn với patient và bác sĩ/slot hợp lệ.
- Public booking chỉ nên tạo lịch với dữ liệu tối thiểu, không mở quyền xem dữ liệu nội bộ.
- Portal `/api/v1/me/...` chỉ trả dữ liệu của chính bệnh nhân đăng nhập.
- Đổi lịch và hủy lịch cần giữ lý do để audit/nghiệp vụ kiểm tra lại.

Chi tiết cũ: [sprint-03-clinic-booking.md](./sprint-03-clinic-booking.md)

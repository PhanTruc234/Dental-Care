# Sprint 03 - Clinic Booking

Sprint này làm phần vận hành phòng khám: hồ sơ bệnh nhân, ca làm, lịch hẹn và luồng đặt lịch public/portal.

## Mục Tiêu Sprint

- Lễ tân tạo và quản lý bệnh nhân.
- Admin/lễ tân xếp ca làm cho nha sĩ/nhân viên.
- Người dùng xem slot trống và đặt lịch.
- Lễ tân xử lý trạng thái lịch hẹn.

## Chức Năng Bệnh Nhân

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Tạo bệnh nhân | Tạo hồ sơ bệnh nhân mới | `POST /patients` | fullName, phone, gender, dob, address, allergy, note | `PatientResponse` |
| 2 | Danh sách bệnh nhân | Tìm/lọc bệnh nhân | `GET /patients` | page, limit, search/filter | `PatientListResponse` |
| 3 | Kiểm tra trùng | Gợi ý hồ sơ có thể trùng | `GET /patients/duplicates` | phone/name/citizenId tùy query | `DuplicatesResponse` |
| 4 | Chi tiết bệnh nhân | Xem hồ sơ đầy đủ | `GET /patients/{patientId}` | `patientId` | `PatientResponse` |
| 5 | Cập nhật bệnh nhân | Sửa thông tin bệnh nhân | `PATCH /patients/{patientId}` | params + body cập nhật | `PatientResponse` |
| 6 | Xóa mềm | Ẩn hồ sơ khỏi danh sách active | `DELETE /patients/{patientId}` | `patientId` | Message |
| 7 | Khôi phục | Restore bệnh nhân đã xóa mềm | `POST /patients/{patientId}/restore` | `patientId` | `PatientResponse` |

## Chức Năng Lịch Làm

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Tạo ca | Tạo ca làm một ngày | `POST /schedules` | staffId, workDate, shift, mode, startTime/endTime, isWorking | `ScheduleResponse` |
| 2 | Tạo hàng loạt | Tạo nhiều ca theo nhiều ngày/ca | `POST /schedules/bulk` | staffId, dates, shifts, note | `BulkScheduleResponse`: requested, created, skipped |
| 3 | Danh sách ca | Xem lịch làm theo khoảng ngày | `GET /schedules` | from, to, staffId, shift, isWorking | `ScheduleListResponse` |
| 4 | Chi tiết ca | Xem một ca | `GET /schedules/{scheduleId}` | `scheduleId` | `ScheduleResponse` |
| 5 | Cập nhật ca | Sửa isWorking/note/thông tin ca | `PATCH /schedules/{scheduleId}` | params + body | `ScheduleResponse` |
| 6 | Xóa ca | Xóa nếu chưa có appointment/attendance | `DELETE /schedules/{scheduleId}` | `scheduleId` | Message |
| 7 | Copy lịch | Sao chép lịch từ khoảng nguồn sang ngày đích | `POST /schedules/copy` | sourceFrom, sourceTo, targetFrom, staffId? | `CopyScheduleResponse` |

## Chức Năng Lịch Hẹn

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Xem slot trống | Tính slot không bị trùng trong ca nha sĩ | `GET /appointments/available-slots` | dentistId, date, duration, step | `AvailableSlotsResponse` |
| 2 | Tạo lịch hẹn | Đặt lịch cho bệnh nhân | `POST /appointments` | patientId, scheduleId, serviceId?, scheduledAt, duration?, note, booker info | `AppointmentResponse` |
| 3 | Danh sách lịch | Lọc lịch theo nha sĩ, bệnh nhân, trạng thái, ngày | `GET /appointments` | page, limit, dentistId, patientId, status, from, to | `AppointmentListResponse` |
| 4 | Chi tiết lịch | Xem thông tin lịch hẹn | `GET /appointments/{appointmentId}` | `appointmentId` | `AppointmentResponse` |
| 5 | Xác nhận | Chuyển `PENDING -> CONFIRMED` | `POST /appointments/{id}/confirm` | appointmentId | `AppointmentResponse` |
| 6 | Check-in | Chuyển `CONFIRMED -> CHECKED_IN` | `POST /appointments/{id}/check-in` | appointmentId | `AppointmentResponse` |
| 7 | Hoàn tất | Chuyển `CHECKED_IN -> COMPLETED` | `POST /appointments/{id}/complete` | appointmentId | `AppointmentResponse` |
| 8 | Không đến | Chuyển sang `NO_SHOW` | `POST /appointments/{id}/no-show` | appointmentId | `AppointmentResponse` |
| 9 | Hủy lịch | Chuyển sang `CANCELLED` | `POST /appointments/{id}/cancel` | appointmentId, reason | `AppointmentResponse` |
| 10 | Đổi lịch | Cập nhật schedule/time nếu chưa hoàn tất | `PATCH /appointments/{id}/reschedule` | appointmentId, scheduleId, scheduledAt, duration? | `AppointmentResponse` |

## Public Và Portal Booking

| Chức năng | Làm gì | Đầu vào | Kết quả |
| --- | --- | --- | --- |
| Public dentists | Khách xem nha sĩ có thể đặt | filter nếu có | Danh sách nha sĩ |
| Public slots | Khách xem slot trống | dentistId, date, duration | Danh sách slot |
| Guest booking | Khách đặt lịch | thông tin bệnh nhân/booker/schedule | `GuestBookingResponse` |
| Portal appointments | Patient xem lịch của mình | query ngày/trạng thái nếu có | `MyAppointmentsResponse` |
| Portal cancel | Patient hủy lịch của mình | appointmentId, reason | `MyAppointmentResponse` |

## Rule Cần Đúng

- Không đặt lịch trong quá khứ.
- Lịch phải nằm trong ca làm của nha sĩ.
- Không overlap lịch active của cùng nha sĩ.
- Lịch `CANCELLED` và `NO_SHOW` không giữ slot.
- Ca có appointment hoặc attendance không được xóa.
- Bệnh nhân xóa mềm không nên dùng cho lịch mới.

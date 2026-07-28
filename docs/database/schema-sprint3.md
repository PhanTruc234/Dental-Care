# Schema Sprint 3 - Clinic Booking

Sprint này dùng các bảng bệnh nhân, lịch làm và lịch hẹn.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `patients` | Hồ sơ bệnh nhân | patientCode, fullName, phone, allergy, deletedAt |
| `staff_schedules` | Ca làm của nhân viên/nha sĩ | staffId, workDate, shift, startTime, endTime, isWorking |
| `appointments` | Lịch hẹn khám | patientId, dentistId, scheduleId, serviceId, scheduledAt, duration, status |

## Quan Hệ

```txt
Staff 1--n StaffSchedule
StaffSchedule 1--n Appointment
Patient 1--n Appointment
Staff(DENTIST) 1--n Appointment
Service 1--n Appointment
```

## Constraint Quan Trọng

- `staff_schedules`: unique `(staffId, workDate, shift)`.
- `appointments`: index theo `(dentistId, scheduledAt)`.
- Migration có ràng buộc chống overlap lịch hẹn.

## Kết Quả Sprint

- Lễ tân tạo được bệnh nhân.
- Admin/lễ tân xếp được ca làm.
- Hệ thống tạo lịch hẹn và chống trùng slot.

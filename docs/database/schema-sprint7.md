# Schema Sprint 7 - Attendance And Audit

Sprint này hoàn thiện chấm công và audit log.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `attendances` | Chấm công theo ca | staffId, scheduleId, checkIn, checkOut, lateMinutes, status |
| `audit_logs` | Nhật ký thao tác | action, entity, entityId, oldValue, newValue, userId |

## Quan Hệ

```txt
Staff 1--n Attendance
StaffSchedule 1--0..1 Attendance
User 1--n AuditLog
```

## Constraint Quan Trọng

- `attendances.scheduleId` unique: một ca chỉ có một attendance.
- Audit dùng `entity/entityId` thay vì foreign key cứng để log được nhiều loại bảng.

## Kết Quả Sprint

- Nhân viên check-in/check-out theo ca.
- Admin xem lịch sử chấm công.
- Admin xem audit log thao tác quan trọng.

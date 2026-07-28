# Attendance Feature

Chấm công là chức năng QR cho nhân viên phòng khám. Nó liên kết trực tiếp với lịch làm việc trong `StaffSchedule`.

## Mục Tiêu

- Admin tạo QR chấm công có thời hạn.
- Nhân viên dùng camera quét QR.
- Hệ thống tự xác định lần quét là check-in hay check-out.
- Nhân viên xem ca hôm nay và lịch sử chấm công.
- Admin xem danh sách chấm công toàn phòng khám.

## Thành Phần Backend

| File | Vai trò |
| --- | --- |
| `attendance.route.ts` | Endpoint QR, check, today, history, admin list |
| `attendance.service.ts` | Rule chọn ca, check-in, check-out, tính trễ |
| `attendance.schema.ts` | Request/response schema |
| `attendance.docs.ts` | OpenAPI docs |

## Thành Phần Frontend

| File/khu vực | Vai trò |
| --- | --- |
| `AttendancePage` | Trang chấm công, ca hôm nay, lịch sử |
| `AttendanceScannerDialog` | Mở camera và scan QR |
| `AttendanceQrPanel` | Admin tạo và hiển thị QR |
| `useAttendance` | Query/mutation hook |

## Endpoint Chính

| Endpoint | Quyền | Ý nghĩa |
| --- | --- | --- |
| `POST /attendance/qr-token` | Admin | Tạo QR token |
| `POST /attendance/check` | Staff roles | Quét QR check-in/check-out |
| `GET /attendance/me/today` | Staff roles | Xem ca hôm nay |
| `GET /attendance/me` | Staff roles | Xem lịch sử của mình |
| `GET /attendance` | Admin | Xem toàn bộ chấm công |

## Rule Chọn Ca

```txt
Nếu có ca đã check-in nhưng chưa check-out
  -> chọn ca đó để check-out
Ngược lại
  -> tìm ca hôm nay chưa attendance
  -> cho check-in từ trước giờ bắt đầu theo ATTENDANCE_EARLY_CHECK_IN_MINUTES
  -> không cho check-in sau khi ca đã kết thúc
```

Nếu chưa tới giờ ca, API báo thời điểm ca tiếp theo bắt đầu. Nếu không còn ca phù hợp, API trả lỗi nghiệp vụ.

## Rule Check-In

```txt
rawLateMinutes = ceil(now - startTime)
lateMinutes = rawLateMinutes > ATTENDANCE_LATE_GRACE_MINUTES ? rawLateMinutes : 0
status = lateMinutes > 0 ? LATE : PRESENT
```

Mặc định hiện tại:

- `ATTENDANCE_LATE_GRACE_MINUTES = 10`
- Check-in muộn trong 10 phút đầu vẫn tính đúng giờ.
- Muộn quá 10 phút mới hiện `Đi trễ`.

## Rule Check-Out

Check-out chỉ được quét trong cửa sổ cuối ca:

```txt
checkOutStart = endTime - ATTENDANCE_CHECK_OUT_WINDOW_MINUTES
now < checkOutStart -> không cho check-out
now >= checkOutStart -> cho check-out
```

Mặc định hiện tại:

- `ATTENDANCE_CHECK_OUT_WINDOW_MINUTES = 10`
- Ví dụ ca `17:34-17:50` thì từ `17:40` mới được check-out.

## Chống Quét Trùng

Sau check-in, nếu quét lại quá nhanh trong `ATTENDANCE_DUPLICATE_SCAN_SECONDS`, hệ thống không check-out mà trả action `ALREADY_CHECKED_IN`.

Mặc định hiện tại:

- `ATTENDANCE_DUPLICATE_SCAN_SECONDS = 120`

## Response Chính

```json
{
  "message": "Check-out thành công",
  "data": {
    "action": "CHECK_OUT",
    "attendance": {
      "attendanceId": "uuid",
      "checkIn": "date",
      "checkOut": "date",
      "lateMinutes": 0,
      "status": "PRESENT"
    }
  }
}
```

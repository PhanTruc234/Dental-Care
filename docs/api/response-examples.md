# Response Examples

File này mô tả response bằng ví dụ gần với API thật. Các field cụ thể có thể thay đổi theo module, nhưng format bao ngoài ổn định.

## Login Thành Công

```json
{
  "message": "Đăng nhập thành công",
  "data": {
    "accessToken": "jwt-token",
    "user": {
      "userId": "uuid",
      "email": "admin@example.com",
      "role": "ADMIN"
    }
  }
}
```

## Danh Sách Có Phân Trang

```json
{
  "message": "Success",
  "data": {
    "items": [
      {
        "patientId": "uuid",
        "patientCode": "BN000001",
        "fullName": "Nguyễn Văn A",
        "phone": "0900000000"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

## Lịch Hẹn

```json
{
  "message": "Đặt lịch thành công",
  "data": {
    "appointmentId": "uuid",
    "status": "PENDING",
    "scheduledAt": "2026-07-28T03:00:00.000Z",
    "duration": 30,
    "endAt": "2026-07-28T03:30:00.000Z",
    "patient": {
      "patientId": "uuid",
      "fullName": "Nguyễn Văn A"
    },
    "dentist": {
      "staffId": "uuid",
      "fullName": "Bác sĩ B"
    }
  }
}
```

## Chấm Công

```json
{
  "message": "Check-in thành công",
  "data": {
    "action": "CHECK_IN",
    "attendance": {
      "attendanceId": "uuid",
      "shift": "AFTERNOON",
      "checkIn": "2026-07-28T10:34:18.000Z",
      "checkOut": null,
      "lateMinutes": 0,
      "status": "PRESENT"
    }
  }
}
```

Các action có thể là:

- `CHECK_IN`: lần quét đầu hợp lệ.
- `CHECK_OUT`: lần quét ra hợp lệ.
- `ALREADY_CHECKED_IN`: quét lại quá sớm trong khoảng chống trùng.

## Hóa Đơn

```json
{
  "message": "Đã ghi nhận thanh toán",
  "data": {
    "invoiceId": "uuid",
    "invoiceNo": "HD-2026-00001",
    "status": "PARTIALLY_PAID",
    "totalAmount": 1000000,
    "discount": 100000,
    "finalAmount": 900000,
    "paid": 500000,
    "items": [],
    "payments": []
  }
}
```

## Lỗi Validate Hoặc Nghiệp Vụ

```json
{
  "status": "error",
  "message": "Bác sĩ đã có lịch hẹn trùng khung giờ này",
  "requestId": "req-123",
  "details": {
    "reason": "OVERLAP",
    "candidates": []
  }
}
```

Các lỗi hay gặp:

| Mã HTTP | Trường hợp |
| --- | --- |
| `400` | Dữ liệu sai, rule nghiệp vụ không hợp lệ |
| `401` | Chưa đăng nhập hoặc token hết hạn |
| `403` | Không đủ quyền |
| `404` | Không tìm thấy bản ghi |
| `409` | Trùng dữ liệu hoặc conflict nghiệp vụ |
| `500` | Lỗi server ngoài dự kiến |

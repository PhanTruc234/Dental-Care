# Response Format

Hệ thống dùng response envelope thống nhất cho hầu hết API thành công. Mục này giúp đọc nhanh API trả về gì mà không cần mở từng controller.

## Success Response

```json
{
  "message": "Success",
  "data": {}
}
```

- `message`: thông báo ngắn, có thể là `Success`, `Created` hoặc thông báo nghiệp vụ.
- `data`: dữ liệu chính của API, có thể là object, array hoặc `undefined`.
- Response này được tạo qua helper `ok()`, `created()`, `accepted()`.

## Created Response

```json
{
  "message": "Created",
  "data": {}
}
```

Dùng cho các thao tác tạo mới khi controller trả status `201`.

## Paginated Response

Các API danh sách dùng dạng:

```json
{
  "message": "Success",
  "data": {
    "items": [],
    "meta": {
      "page": 1,
      "limit": 20,
      "total": 137,
      "totalPages": 7
    }
  }
}
```

Các response kiểu này xuất hiện ở users, staff, patients, medicines, appointments, treatment records, invoices, audit logs, stock transactions.

## Error Response

```json
{
  "status": "error",
  "message": "Dữ liệu không hợp lệ",
  "requestId": "request-id",
  "details": {}
}
```

- `status`: luôn là `error`.
- `message`: lỗi nghiệp vụ hoặc lỗi validate.
- `requestId`: giúp trace log.
- `details`: chỉ có khi lỗi có dữ liệu bổ sung.
- Ở môi trường development có thể có thêm `stack` hoặc `rawMessage`.

## Các Loại Response Theo Nghiệp Vụ

| Loại | Dạng data | Ví dụ module |
| --- | --- | --- |
| Message-only | `undefined` hoặc object rỗng | logout, resend verification |
| Detail object | Một bản ghi chi tiết | patient detail, invoice detail, treatment record |
| List array | Mảng không phân trang | schedules, today attendance, low stock |
| Paged list | `{ items, meta }` | patients, invoices, appointments |
| Action result | `{ action, entity }` | attendance check |
| External link | `{ checkoutUrl, qrCode, expiresAt }` | PayOS payment link |
| File response | PDF/binary | invoice PDF |

## Response Schema Theo Module

| Module | Response/schema chính |
| --- | --- |
| Auth | `RegisterResponse`, `LoginResponse`, `MeResponse`, `SessionsResponse` |
| Users/Staff | `UsersResponse`, `UserDetailResponse`, `StaffListResponse`, `StaffDetailResponse` |
| Patients | `PatientListResponse`, `PatientResponse`, `DuplicatesResponse` |
| Appointments | `AppointmentListResponse`, `AppointmentResponse`, `AvailableSlotsResponse` |
| Schedules/Attendance | `ScheduleListResponse`, `ScheduleResponse`, `CheckAttendanceResponse`, `AttendanceListResponse` |
| Treatment | `RecordsResponse`, `RecordResponse`, `AttachmentUrlResponse` |
| Inventory | `BatchResponse`, `MedicineStockResponse`, `LowStockResponse`, `NearExpiryResponse`, `StockTransactionsResponse` |
| Invoices | `InvoicesResponse`, `InvoiceResponse`, `PaymentLinkResponse` |
| Catalog | `SpecialtyResponse`, `ServiceResponse`, `MedicineResponse`, `ManufacturerResponse` |

## Cách Đọc Response Khi Debug

Khi frontend báo lỗi, nên nhìn theo thứ tự:

1. HTTP status là bao nhiêu.
2. `message` trong response là gì.
3. Có `details.reason` không, ví dụ `OVERLAP`, `ALLERGY_WARNING`.
4. API đó là detail, list hay action result.
5. Nếu là lỗi 401, kiểm tra refresh token/cookie trước khi debug nghiệp vụ.

## Ghi Chú Thiết Kế

- Response thành công không có field `status`, chỉ có `message` và `data`.
- Response lỗi có `status: "error"`, giúp client phân biệt rõ với success.
- Pagination meta thống nhất giúp table FE dễ tái sử dụng.
- Các schema OpenAPI dùng `envelope()` và `pagedEnvelope()` để giữ format đồng nhất.

# OpenAPI Notes

Backend có hệ thống OpenAPI tự build từ các file `*.docs.ts` trong `server/src/modules`.

## Nơi Xem Docs

- `/api-docs`: giao diện Swagger UI khi không ở production.
- `/openapi.json`: JSON OpenAPI thô.

## Cách Module Khai Báo Docs

Thông thường một module có các file:

```txt
<module>.schema.ts  # định nghĩa request/response bằng Zod
<module>.docs.ts    # registerPath cho OpenAPI
```

`schema.ts` định nghĩa response như `AppointmentResponse`, `PatientListResponse`, `RecordResponse`. `docs.ts` gắn response đó vào endpoint cụ thể.

## Luồng Build OpenAPI

```txt
server/src/app.ts
  -> buildOpenApiDocument()
  -> import các module docs
  -> registry.registerPath(...)
  -> OpenApiGeneratorV31
  -> /openapi.json và /api-docs
```

## Các Nhóm Đã Có Docs

- Auth/session/password.
- Users, staff, specialties.
- Service categories, services.
- Manufacturers, medicines.
- Patients.
- Schedules.
- Audit logs.
- Appointments.
- Portal/public booking.
- Inventory.
- Treatment.
- Attendance.

## Hiện Trạng Đáng Chú Ý

- Hầu hết module chính đã được import vào `shared/openapi/generate.ts`.
- `invoice` có route và schema response, nhưng `invoice.docs` hiện đang chưa được import trong OpenAPI generator.
- Nếu muốn API docs đầy đủ hơn, bước tiếp theo là bổ sung `invoice.docs.ts` hoặc bật import docs của invoice.

## Mức Độ Chi Tiết Nên Giữ

- Docs OpenAPI nên ghi endpoint, request chính, response chính, lỗi phổ biến.
- Không nên nhồi toàn bộ logic service vào OpenAPI; logic đó nên để ở docs chức năng hoặc rule nghiệp vụ.
- Với endpoint có trạng thái phức tạp như appointment, treatment, invoice, nên thêm description ngắn về trạng thái hợp lệ.

## Checklist Khi Thêm Endpoint Mới

1. Thêm route trong `<module>.route.ts`.
2. Thêm validate schema nếu có body/query/params.
3. Thêm response schema trong `<module>.schema.ts`.
4. Thêm `registry.registerPath` trong `<module>.docs.ts`.
5. Import docs đó vào `shared/openapi/generate.ts`.
6. Mở `/api-docs` để kiểm tra endpoint hiển thị đúng.

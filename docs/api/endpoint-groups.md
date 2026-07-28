# Endpoint Groups

Base API hiện tại là `/api/v1`. Bảng dưới đây gom endpoint theo nghiệp vụ, ghi rõ mục đích, quyền và response/schema chính.

## Auth Và Session

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `POST /auth/register` | Public | `RegisterResponse` | Đăng ký tài khoản |
| `GET /auth/verify-email` | Public | `MessageResponse` | Xác thực email bằng token |
| `POST /auth/resend-verification` | Public | `MessageResponse` | Gửi lại email xác thực |
| `POST /auth/login` | Public | `LoginResponse` | Đăng nhập local |
| `POST /auth/google` | Public | `LoginResponse` | Đăng nhập Google |
| `POST /auth/refresh-token` | Cookie refresh | Token response | Cấp lại access token |
| `POST /auth/logout` | Cookie/session | `MessageResponse` | Logout phiên hiện tại |
| `POST /auth/forgot-password` | Public | `MessageResponse` | Gửi link quên mật khẩu |
| `POST /auth/reset-password` | Public | `MessageResponse` | Đặt lại mật khẩu |
| `POST /auth/change-password` | User | `MessageResponse` | Đổi mật khẩu khi đã đăng nhập |
| `GET /auth/me` | User | `MeResponse` | Lấy thông tin user hiện tại |
| `GET /auth/sessions` | User | `SessionsResponse` | Danh sách phiên |
| `POST /auth/logout-all` | User | `MessageResponse` | Thu hồi tất cả phiên |
| `DELETE /auth/sessions/{sessionId}` | User | `MessageResponse` | Thu hồi một phiên |

## Quản Trị User Và Nhân Sự

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /users` | Admin | `UsersResponse` | Danh sách user |
| `GET /users/{userId}` | Admin | `UserDetailResponse` | Chi tiết user |
| `PATCH /users/{userId}/status` | Admin | Message | Bật/tắt user |
| `PATCH /users/{userId}/role` | Admin | Message | Đổi role |
| `GET /staff` | Staff roles | `StaffListResponse` | Danh sách nhân viên |
| `GET /staff/{staffId}` | Staff roles | `StaffDetailResponse` | Chi tiết nhân viên |
| `POST /staff` | Admin | `StaffDetailResponse` | Tạo nhân viên |
| `PATCH /staff/{staffId}` | Admin | `StaffDetailResponse` | Cập nhật nhân viên |

## Danh Mục

| Nhóm | Endpoint | Quyền ghi | Response chính |
| --- | --- | --- | --- |
| Specialties | `/specialties` | Admin | `SpecialtyResponse` |
| Service categories | `/service-categories` | Admin | `ServiceCategoryResponse` |
| Services | `/services` | Admin | `ServiceResponse` |
| Manufacturers | `/manufacturers` | Admin | `ManufacturerResponse` |
| Medicines | `/medicines` | Admin | `MedicineResponse` |

Danh mục là dữ liệu nền cho các module khác. Ví dụ `services` dùng khi đặt lịch và thêm treatment item, `medicines` dùng khi kê đơn và bán lẻ.

## Bệnh Nhân

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /patients` | Staff roles | `PatientListResponse` | Danh sách/lọc bệnh nhân |
| `GET /patients/duplicates` | Staff roles | `DuplicatesResponse` | Kiểm tra hồ sơ trùng |
| `GET /patients/{patientId}` | Staff roles | `PatientResponse` | Chi tiết bệnh nhân |
| `POST /patients` | Admin/receptionist | `PatientResponse` | Tạo hồ sơ |
| `PATCH /patients/{patientId}` | Admin/receptionist/dentist | `PatientResponse` | Cập nhật hồ sơ |
| `DELETE /patients/{patientId}` | Admin | Message | Xóa mềm |
| `POST /patients/{patientId}/restore` | Admin | `PatientResponse` | Khôi phục |

## Lịch Làm Và Chấm Công

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /schedules` | Staff roles | `ScheduleListResponse` | Xem lịch làm |
| `POST /schedules` | Admin/receptionist | `ScheduleResponse` | Tạo ca |
| `POST /schedules/bulk` | Admin/receptionist | `BulkScheduleResponse` | Tạo hàng loạt |
| `GET /schedules/{scheduleId}` | Staff roles | `ScheduleResponse` | Chi tiết ca |
| `PATCH /schedules/{scheduleId}` | Admin/receptionist | `ScheduleResponse` | Sửa ca |
| `DELETE /schedules/{scheduleId}` | Admin/receptionist | Message | Xóa ca nếu chưa có dữ liệu liên quan |
| `POST /schedules/copy` | Admin/receptionist | `CopyScheduleResponse` | Copy lịch |
| `POST /attendance/qr-token` | Admin | `QrTokenResponse` | Tạo QR |
| `POST /attendance/check` | Staff roles | `CheckAttendanceResponse` | Check-in/check-out |
| `GET /attendance/me/today` | Staff roles | `TodayAttendanceResponse` | Ca hôm nay |
| `GET /attendance/me` | Staff roles | `AttendanceListResponse` | Lịch sử của tôi |
| `GET /attendance` | Admin | `AttendanceListResponse` | Danh sách toàn phòng khám |

## Lịch Hẹn Và Portal

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /appointments` | Staff roles | `AppointmentListResponse` | Danh sách lịch hẹn |
| `GET /appointments/available-slots` | Staff roles | `AvailableSlotsResponse` | Slot trống |
| `GET /appointments/{appointmentId}` | Staff roles | `AppointmentResponse` | Chi tiết lịch |
| `POST /appointments` | Admin/receptionist | `AppointmentResponse` | Tạo lịch |
| `POST /appointments/{id}/confirm` | Admin/receptionist | `AppointmentResponse` | Xác nhận |
| `POST /appointments/{id}/check-in` | Admin/receptionist | `AppointmentResponse` | Check-in bệnh nhân |
| `POST /appointments/{id}/complete` | Admin/receptionist | `AppointmentResponse` | Hoàn tất |
| `POST /appointments/{id}/no-show` | Admin/receptionist | `AppointmentResponse` | Không đến |
| `POST /appointments/{id}/cancel` | Admin/receptionist | `AppointmentResponse` | Hủy |
| `PATCH /appointments/{id}/reschedule` | Admin/receptionist | `AppointmentResponse` | Đổi lịch |
| `GET /me/dentists` | Patient | `PortalDentistsResponse` | Nha sĩ có thể đặt |
| `GET /me/appointments` | Patient | `MyAppointmentsResponse` | Lịch của tôi |
| `POST /me/appointments` | Patient | `MyAppointmentResponse` | Đặt lịch cá nhân |
| `POST /me/appointments/{id}/cancel` | Patient | `MyAppointmentResponse` | Hủy lịch cá nhân |
| `GET /public/dentists` | Public | Public response | Nha sĩ public |
| `GET /public/dentists/{id}/slots` | Public | Public response | Slot public |
| `POST /public/appointments` | Public | `GuestBookingResponse` | Khách đặt lịch |

## Điều Trị

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /treatments` | Staff roles | `RecordsResponse` | Danh sách hồ sơ |
| `POST /treatments` | Admin/dentist | `RecordResponse` | Tạo hồ sơ |
| `GET /treatments/{treatmentRecordId}` | Staff roles | `RecordResponse` | Chi tiết hồ sơ |
| `PATCH /treatments/{treatmentRecordId}` | Admin/dentist | `RecordResponse` | Sửa hồ sơ DRAFT |
| `POST /treatments/{id}/items` | Admin/dentist | `RecordResponse` | Thêm dịch vụ |
| `DELETE /treatments/{id}/items/{itemId}` | Admin/dentist | `RecordResponse` | Xóa dịch vụ |
| `POST /treatments/{id}/prescriptions` | Admin/dentist | `RecordResponse` | Kê thuốc |
| `DELETE /treatments/{id}/prescriptions/{prescriptionId}` | Admin/dentist | `RecordResponse` | Xóa thuốc |
| `POST /treatments/{id}/finalize` | Admin/dentist | `RecordResponse` | Chốt hồ sơ |
| `POST /treatments/{id}/void` | Admin | `RecordResponse` | Hủy hồ sơ |
| `POST /treatments/{id}/attachments` | Admin/dentist/assistant | Message | Upload file |
| `GET /treatments/attachments/{attachmentId}/url` | Staff roles | `AttachmentUrlResponse` | Link xem file |
| `DELETE /treatments/attachments/{attachmentId}` | Admin | Message | Xóa file |

## Kho, Hóa Đơn Và Thanh Toán

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `POST /inventories/import` | Admin/assistant | `BatchResponse` | Nhập lô thuốc |
| `POST /inventories/export` | Admin/assistant | `ExportResultResponse` | Xuất kho |
| `POST /inventories/adjust` | Admin/assistant | `BatchResponse` | Điều chỉnh tồn |
| `GET /inventories/low-stock` | Staff roles | `LowStockResponse` | Thuốc tồn thấp |
| `GET /inventories/near-expiry` | Staff roles | `NearExpiryResponse` | Lô gần hết hạn |
| `GET /inventories/medicines/{medicineId}` | Staff roles | `MedicineStockResponse` | Tồn theo thuốc |
| `GET /inventories/transactions` | Staff roles | `StockTransactionsResponse` | Lịch sử kho |
| `GET /invoices` | Staff roles | `InvoicesResponse` | Danh sách hóa đơn |
| `POST /invoices/from-treatment` | Admin/receptionist | `InvoiceResponse` | Hóa đơn từ điều trị |
| `POST /invoices/retail` | Admin/receptionist | `InvoiceResponse` | Hóa đơn bán lẻ |
| `GET /invoices/{invoiceId}` | Staff roles | `InvoiceResponse` | Chi tiết hóa đơn |
| `GET /invoices/{invoiceId}/pdf` | Staff roles | PDF | Xuất PDF |
| `POST /invoices/{invoiceId}/payments` | Admin/receptionist | `InvoiceResponse` | Ghi nhận thanh toán |
| `POST /invoices/{invoiceId}/payment-link` | Admin/receptionist | `PaymentLinkResponse` | Tạo PayOS QR/link |
| `POST /invoices/{invoiceId}/cancel` | Admin | `InvoiceResponse` | Hủy hóa đơn |
| `POST /invoices/{invoiceId}/reconcile-payment` | Admin/receptionist | `InvoiceResponse` | Đối soát PayOS |

## Audit Và Health

| Endpoint | Quyền | Response chính | Ý nghĩa |
| --- | --- | --- | --- |
| `GET /audit-logs` | Admin | `AuditLogsResponse` | Nhật ký thao tác |
| `GET /health` | Public/internal | JSON đơn giản | Kiểm tra server |
| `GET /openapi.json` | Non-production | OpenAPI JSON | API docs raw |
| `/api-docs` | Non-production | Swagger UI | API docs UI |

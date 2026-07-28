# Phase 04 - Hardening

Giai đoạn này là hoàn thiện, ổn định và chuẩn bị triển khai thực tế.

## Mục Tiêu

- Làm hệ thống dễ demo, dễ vận hành.
- Hoàn thiện API docs và tài liệu phân tích.
- Bổ sung kiểm thử cho luồng quan trọng.
- Rà soát bảo mật, permission và biến môi trường.
- Chuẩn bị deploy production.

## Phạm Vi Công Việc

| Nhóm | Nội dung |
| --- | --- |
| Docs | Bổ sung docs cho module thiếu, đặc biệt invoice OpenAPI |
| Validation | Rà soát schema request, message lỗi, constraint DB |
| Permission | Kiểm tra role FE/BE khớp nhau |
| Testing | Unit/integration cho auth, appointment, treatment, inventory, invoice |
| Observability | Logger, requestId, audit log, error handler |
| Deployment | Env, CORS, cookie, storage, PayOS, SMTP |
| UI polish | Dashboard, reports, settings, loading/error state |

## Checklist Kỹ Thuật

- `pnpm run typecheck` backend/client pass.
- Lint/format pass.
- Swagger `/api-docs` hiển thị đủ module.
- `.env.example` đủ biến quan trọng.
- Không dùng secret mặc định khi deploy.
- Upload file test với ảnh/PDF hợp lệ và file quá dung lượng.
- Payment link test cả webhook và reconcile.
- Timezone appointment/attendance đúng khi deploy.

## Test Nên Ưu Tiên

| Luồng | Lý do |
| --- | --- |
| Auth refresh/logout | Ảnh hưởng toàn app |
| Appointment overlap | Dễ lỗi khi nhiều người đặt cùng lúc |
| Treatment finalize | Có trừ kho và khóa hồ sơ |
| Inventory FEFO | Quan trọng với thuốc/hạn dùng |
| Invoice payment | Liên quan tiền |
| Attendance rules | Có rule thời gian dễ sai |
| Permission | Tránh user thao tác sai quyền |

## Kết Quả Mong Đợi

- Hệ thống dễ demo, dễ vận hành.
- API docs phản ánh đúng route đang có.
- Các lỗi phổ biến được xử lý rõ ràng.
- Có nền tảng để mở rộng báo cáo, lương hoặc chăm sóc khách hàng.

## Ghi Chú Hiện Trạng

- Reports/settings trên frontend đang là khu vực có thể hoàn thiện sau.
- Invoice route/schema đã có nhiều nghiệp vụ, nhưng OpenAPI docs nên được bổ sung để đồng bộ với các module khác.
- Nếu triển khai thật, cần kiểm tra kỹ cấu hình cookie/CORS/HTTPS.

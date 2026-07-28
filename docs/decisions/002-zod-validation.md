# 002 - Dùng Zod Cho Validation Và OpenAPI

## Quyết Định

Dùng Zod schema cho request body, query, params và response schema OpenAPI.

## Lý Do

- Validation nằm gần module nghiệp vụ.
- Schema vừa dùng runtime validation vừa sinh docs OpenAPI.
- Error message có thể viết bằng tiếng Việt.
- Giảm lặp giữa controller và docs.

## Hệ Quả

- Mỗi endpoint mới cần có schema rõ ràng.
- Nếu response thực tế đổi, cần cập nhật schema để Swagger không lệch.
- Các module nên import `z` từ shared OpenAPI wrapper để `.openapi()` hoạt động ổn định.

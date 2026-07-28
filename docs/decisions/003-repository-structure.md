# 003 - Cấu Trúc Theo Module/Feature

## Quyết Định

Backend chia theo module nghiệp vụ, frontend chia theo feature.

## Backend Pattern

```txt
modules/<module>/
  route.ts
  controller.ts
  service.ts
  schema.ts
  docs.ts
```

## Frontend Pattern

```txt
features/<feature>/
  api/
  hooks/
  pages/
  components/
  schemas/
  types.ts
```

## Lý Do

- Dễ tìm chức năng theo tên module.
- Dễ map frontend với backend.
- Phù hợp khi dự án có nhiều nghiệp vụ độc lập.

## Hệ Quả

- Code shared cần đặt đúng chỗ, tránh nhét nghiệp vụ riêng vào `shared`.
- Khi thêm feature mới nên tạo đủ API/hook/page/type để nhất quán.

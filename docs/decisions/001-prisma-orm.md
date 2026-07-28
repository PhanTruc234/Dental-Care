# 001 - Chọn Prisma ORM

## Quyết Định

Sử dụng Prisma để quản lý schema, migration và truy vấn database.

## Lý Do

- Schema tập trung trong `schema.prisma`.
- Sinh type cho TypeScript.
- Dễ đọc quan hệ giữa bảng.
- Hỗ trợ migration rõ ràng.
- Phù hợp với hệ thống nhiều bảng như user, staff, patient, appointment, treatment, invoice.

## Hệ Quả

- Service code phụ thuộc Prisma Client.
- Một số query cần khóa dòng hoặc logic đặc biệt vẫn dùng raw SQL, ví dụ trừ kho FEFO hoặc lock invoice/payment.
- Khi đổi schema phải chạy migration và generate client.

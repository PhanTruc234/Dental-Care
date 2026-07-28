# Sprint 2 Plan - Users, Staff And Catalog

## Mục Tiêu

Sprint này làm dữ liệu nền để admin quản lý tài khoản, nhân sự và danh mục nghiệp vụ. Các sprint sau sẽ dùng lại staff, chuyên khoa, dịch vụ, thuốc và nhà sản xuất.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | List users | Admin xem danh sách tài khoản | `GET /api/v1/users` | page, limit, search, role, status | Danh sách user có phân trang |
| 2 | Get user | Admin xem chi tiết một user | `GET /api/v1/users/:userId` | userId | Thông tin user, staff/patient nếu có |
| 3 | Update user status | Khóa/mở tài khoản | `PATCH /api/v1/users/:userId/status` | isActive hoặc status theo schema | User được cập nhật trạng thái |
| 4 | Update user role | Đổi role hệ thống | `PATCH /api/v1/users/:userId/role` | role enum | User được cập nhật role |
| 5 | Staff CRUD | Quản lý hồ sơ nhân sự | `GET/POST/PATCH /api/v1/staff` | employeeCode, fullName, role, specialties, status | Staff detail/list |
| 6 | Specialty CRUD | Quản lý chuyên khoa | `GET/POST/PATCH/DELETE /api/v1/specialties` | name, description? | Specialty được tạo/cập nhật/xóa mềm |
| 7 | Service category CRUD | Quản lý nhóm dịch vụ | `GET/POST/PATCH/DELETE /api/v1/service-categories` | name, description? | Service category |
| 8 | Service CRUD | Quản lý dịch vụ khám/chữa | `GET/POST/PATCH /api/v1/services` | categoryId, code, name, price, duration | Service detail/list |
| 9 | Manufacturer CRUD | Quản lý nhà sản xuất thuốc | `GET/POST/PATCH/DELETE /api/v1/manufacturers` | name, country?, contact? | Manufacturer |
| 10 | Medicine CRUD | Quản lý danh mục thuốc | `GET/POST/PATCH /api/v1/medicines` | code, name, unit, price, minStock, manufacturerId? | Medicine detail/list |

## Response Chính

```json
{
  "message": "Lấy danh sách thành công",
  "data": {
    "items": [],
    "meta": {
      "page": 1,
      "limit": 20,
      "total": 0,
      "totalPages": 0
    }
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `users` | Tài khoản và role |
| `staff` | Hồ sơ nhân viên |
| `staff_specialties` | Gắn nhân viên với chuyên khoa |
| `specialties` | Danh mục chuyên khoa |
| `service_categories` | Nhóm dịch vụ |
| `services` | Dịch vụ khám/chữa |
| `manufacturers` | Nhà sản xuất thuốc |
| `medicines` | Danh mục thuốc |

## Rule Cần Nhớ

- Các API danh mục thường cho staff xem nhưng chỉ admin được tạo/sửa/xóa.
- User status dùng để khóa truy cập mà không xóa dữ liệu lịch sử.
- Staff là profile nghiệp vụ, user là tài khoản đăng nhập.
- Medicine ở sprint này mới là danh mục, tồn kho theo lô nằm ở sprint 5.

Chi tiết cũ: [sprint-02-users-staff-catalog.md](./sprint-02-users-staff-catalog.md)

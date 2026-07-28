# Schema Sprint 2 - Staff And Catalog

Sprint này mở rộng dữ liệu nền: nhân sự, chuyên khoa, dịch vụ, thuốc, nhà sản xuất.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `staff` | Hồ sơ nhân viên | employeeCode, citizenId, phone, status, hireDate |
| `specialties` | Chuyên khoa | name, code |
| `staff_specialties` | Nối staff với specialty | staffId, specialtyId |
| `service_categories` | Nhóm dịch vụ | name, description |
| `services` | Dịch vụ nha khoa | code, name, price, duration, commissionRate, isActive |
| `manufacturers` | Nhà sản xuất thuốc | name, country, isActive |
| `medicines` | Danh mục thuốc | code, name, unit, sellingPrice, minStock, isActive |

## Quan Hệ

```txt
Staff n--n Specialty
ServiceCategory 1--n Service
Manufacturer 1--n Medicine
```

## Kết Quả Sprint

- Admin có dữ liệu nền để tạo lịch, điều trị, kho và hóa đơn.
- Service có duration để tính slot lịch hẹn.
- Medicine có minStock để cảnh báo tồn thấp ở sprint kho.

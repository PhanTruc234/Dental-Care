# Sprint 5 Plan - Inventory

## Mục Tiêu

Sprint này quản lý tồn kho thuốc theo lô. Hệ thống cần nhập kho, xuất kho, điều chỉnh tồn, xem tồn hiện tại, cảnh báo sắp hết và sắp hết hạn.

## Thứ Tự Chức Năng

| Bước | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Import batch | Nhập thuốc vào kho theo lô | `POST /api/v1/inventories/import` | medicineId, batchNo, expiryDate, quantity, unitCost? | Medicine batch mới hoặc cập nhật tồn |
| 2 | Export stock | Xuất kho thủ công | `POST /api/v1/inventories/export` | medicineId, quantity, reason | Tồn kho bị trừ theo FEFO |
| 3 | Adjust stock | Điều chỉnh tồn kho | `POST /api/v1/inventories/adjust` | medicineId, batchId?, quantity, reason | Giao dịch điều chỉnh được ghi nhận |
| 4 | Medicine stock | Xem tồn của một thuốc | `GET /api/v1/inventories/medicines/:medicineId` | medicineId | Tổng tồn và các batch còn hàng |
| 5 | Low stock | Xem thuốc dưới mức tối thiểu | `GET /api/v1/inventories/low-stock` | access token staff | Danh sách thuốc cần nhập thêm |
| 6 | Near expiry | Xem batch sắp hết hạn | `GET /api/v1/inventories/near-expiry` | days? | Danh sách batch gần hết hạn |
| 7 | Stock transactions | Xem lịch sử nhập/xuất/điều chỉnh | `GET /api/v1/inventories/transactions` | page, medicineId?, type?, from?, to? | Lịch sử giao dịch kho |

## Response Chính

```json
{
  "message": "Xuất kho thành công",
  "data": {
    "medicineId": "uuid",
    "quantity": 5,
    "lines": [
      {
        "batchId": "uuid",
        "quantity": 5
      }
    ]
  }
}
```

## Database Dùng Trong Sprint

| Bảng | Vai trò |
| --- | --- |
| `medicines` | Danh mục thuốc |
| `medicine_batches` | Lô thuốc, hạn dùng, số lượng còn lại |
| `stock_transactions` | Lịch sử nhập/xuất/điều chỉnh |
| `treatment_records` | Có thể phát sinh xuất kho khi finalize |
| `invoices` | Có thể phát sinh xuất kho khi bán lẻ |

## Rule FEFO

```txt
Khi xuất thuốc:
  1. Chọn batch còn hàng.
  2. Ưu tiên expiryDate gần nhất.
  3. Trừ lần lượt từng batch.
  4. Ghi stock transaction cho từng dòng xuất.
```

## Rule Cần Nhớ

- Không xuất quá số lượng còn tồn.
- Hạn dùng là dữ liệu quan trọng để FEFO hoạt động đúng.
- `low-stock` dựa trên `minStock` của medicine.
- Lịch sử kho không nên sửa tay, chỉ tạo giao dịch mới để truy vết.

Chi tiết cũ: [sprint-05-inventory.md](./sprint-05-inventory.md)

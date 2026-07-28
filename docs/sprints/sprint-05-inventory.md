# Sprint 05 - Inventory

Sprint này xây quản lý kho thuốc theo lô. Kho liên kết với điều trị và hóa đơn bán lẻ, nên cần đảm bảo transaction và trace giao dịch.

## Mục Tiêu Sprint

- Nhập thuốc theo lô và hạn dùng.
- Xuất kho thủ công.
- Điều chỉnh tồn kho khi kiểm kê.
- Trừ kho tự động theo FEFO cho điều trị/hóa đơn bán lẻ.
- Xem cảnh báo tồn thấp và gần hết hạn.
- Xem lịch sử giao dịch kho.

## Chức Năng Theo Thứ Tự Làm

| Thứ tự | Chức năng | Làm gì | Có gì | Đầu vào | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1 | Nhập lô thuốc | Tạo `MedicineBatch`, tăng tồn | `POST /inventories/import` | medicineId, lotNumber, expiryDate, quantity, costPrice, reason? | `BatchResponse` |
| 2 | Xuất kho | Trừ thuốc theo FEFO | `POST /inventories/export` | medicineId, quantity, reason? | `ExportResultResponse` |
| 3 | Điều chỉnh tồn | Set lại quantityRemaining của một batch | `POST /inventories/adjust` | batchId, newQuantity, reason | `BatchResponse` |
| 4 | Tồn theo thuốc | Xem tổng tồn và các batch | `GET /inventories/medicines/{medicineId}` | medicineId | `MedicineStockResponse` |
| 5 | Tồn thấp | Liệt kê thuốc dưới `minStock` | `GET /inventories/low-stock` | Không bắt buộc | `LowStockResponse` |
| 6 | Gần hết hạn | Liệt kê batch gần hết hạn | `GET /inventories/near-expiry` | days | `NearExpiryResponse` |
| 7 | Lịch sử kho | Xem import/export/adjustment | `GET /inventories/transactions` | page, limit, medicineId?, type?, from?, to? | `StockTransactionsResponse` |

## Có Gì Trong Sprint

| Thành phần | Vai trò |
| --- | --- |
| `MedicineBatch` | Lưu lô, hạn dùng, số nhập, số còn |
| `StockTransaction` | Nhật ký biến động tồn |
| `deductStockFEFO` | Hàm trừ kho lô gần hết hạn trước |
| `InventoryPage` | UI kho |
| `ImportDialog`, `ExportDialog`, `AdjustDialog` | UI thao tác kho |

## Input Chi Tiết

| Body | Field chính |
| --- | --- |
| `ImportBatchBody` | `medicineId`, `lotNumber`, `expiryDate`, `quantity`, `costPrice`, `reason?` |
| `ExportStockBody` | `medicineId`, `quantity`, `reason?` |
| `AdjustStockBody` | `batchId`, `newQuantity`, `reason` |
| `NearExpiryQuery` | `days` |
| `StockTransactionsQuery` | `page`, `limit`, `medicineId?`, `type?`, `from?`, `to?` |

## Rule FEFO

```txt
Cần xuất quantity N
  -> lấy batch của medicine còn hạn và còn quantityRemaining
  -> sort expiryDate tăng dần
  -> khóa batch bằng FOR UPDATE
  -> trừ lần lượt đến đủ N
  -> mỗi batch bị trừ tạo StockTransaction EXPORT
```

## Kết Quả/Response Chính

### BatchResponse

Trả thông tin batch:

- `batchId`
- `lotNumber`
- `expiryDate`
- `quantityIn`
- `quantityRemaining`
- `costPrice`
- `daysUntilExpiry`

### ExportResultResponse

Trả:

- `medicineId`
- `totalExported`
- `lines`: từng lô bị trừ, số lượng trừ, hạn dùng

### LowStockResponse

Trả danh sách thuốc có `currentStock < minStock`, kèm `shortage`.

## Rule Cần Đúng

- Không nhập trùng `medicineId + lotNumber`.
- Không xuất thuốc inactive hoặc không tồn tại.
- Không xuất quá tổng tồn còn hạn.
- Adjustment phải ghi transaction nếu số lượng thay đổi.
- Mọi thao tác thay đổi kho nên ghi audit.

## Kết Thúc Sprint Cần Có

- Nhập/xuất/điều chỉnh kho chạy được.
- Cảnh báo tồn thấp và gần hết hạn hiển thị được.
- Treatment finalize và retail invoice có thể tái dùng `deductStockFEFO`.
- Admin/assistant có thể kiểm tra lịch sử giao dịch kho.

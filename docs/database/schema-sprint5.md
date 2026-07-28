# Schema Sprint 5 - Inventory

Sprint này quản lý tồn kho thuốc theo lô và lịch sử giao dịch kho.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `medicine_batches` | Lô thuốc | medicineId, lotNumber, expiryDate, quantityIn, quantityRemaining |
| `stock_transactions` | Nhật ký kho | type, medicineId, batchId, quantity, reason, createdById |

## Quan Hệ

```txt
Medicine 1--n MedicineBatch
MedicineBatch 1--n StockTransaction
Medicine 1--n StockTransaction
Staff 1--n StockTransaction
```

## Rule FEFO

```txt
Xuất thuốc
  -> lấy batch còn hạn
  -> sort expiryDate tăng dần
  -> trừ batch gần hết hạn trước
  -> ghi StockTransaction EXPORT
```

## Kết Quả Sprint

- Nhập/xuất/điều chỉnh kho có trace.
- Tồn thấp dựa trên `Medicine.minStock`.
- Gần hết hạn dựa trên `MedicineBatch.expiryDate`.

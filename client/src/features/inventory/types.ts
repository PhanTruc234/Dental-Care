export const TX_TYPES = { IMPORT: 'IMPORT', EXPORT: 'EXPORT', ADJUSTMENT: 'ADJUSTMENT' } as const
export type StockTxType = (typeof TX_TYPES)[keyof typeof TX_TYPES]
export const TX_LABELS: Record<StockTxType, string> = { IMPORT: 'Nhập', EXPORT: 'Xuất', ADJUSTMENT: 'Điều chỉnh' }
export const TX_BADGE: Record<StockTxType, string> = {
  IMPORT: 'bg-green-50 text-green-600',
  EXPORT: 'bg-blue-50 text-blue-600',
  ADJUSTMENT: 'bg-amber-50 text-amber-600',
}

export type Batch = {
  batchId: string
  lotNumber: string
  expiryDate: string
  quantityIn: number
  quantityRemaining: number
  costPrice: number
  daysUntilExpiry: number
}
export type MedicineStock = {
  medicineId: string
  code: string
  name: string
  unit: string
  minStock: number
  totalRemaining: number
  batches: Batch[]
}
export type LowStockItem = { medicineId: string; code: string; name: string; unit: string; minStock: number; currentStock: number; shortage: number }
export type NearExpiryItem = { batchId: string; medicineId: string; medicineName: string; lotNumber: string; expiryDate: string; quantityRemaining: number; daysUntilExpiry: number }
export type StockTx = {
  stockTransactionId: string
  type: StockTxType
  medicineName: string
  lotNumber: string | null
  quantity: number
  reason: string | null
  createdByName: string | null
  createdAt: string
}
export type TxParams = { page?: number; limit?: number; medicineId?: string; type?: StockTxType; from?: string; to?: string }

export type ImportPayload = { medicineId: string; lotNumber: string; expiryDate: string; quantity: number; costPrice: number; reason?: string }
export type ExportPayload = { medicineId: string; quantity: number; reason?: string }
export type AdjustPayload = { batchId: string; newQuantity: number; reason: string }
export type InvError = { message?: string }

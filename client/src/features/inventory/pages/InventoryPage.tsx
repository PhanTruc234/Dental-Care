import { useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Clock, Download, Upload } from 'lucide-react'
import { formatDate } from '@/lib/formatDate'
import { formatMoney } from '@/lib/formatMoney'
import { useMedicines } from '@/features/medicines'
import { ImportDialog } from '../components/ImportDialog'
import { ExportDialog } from '../components/ExportDialog'
import { AdjustDialog } from '../components/AdjustDialog'
import { useLowStock } from '../hooks/useLowStock'
import { useMedicineStock } from '../hooks/useMedicineStock'
import { useNearExpiry } from '../hooks/useNearExpiry'
import { useTransactions } from '../hooks/useTransactions'
import { TX_BADGE, TX_LABELS, TX_TYPES, type Batch, type StockTxType } from '../types'

const LIMIT = 15

export default function InventoryPage() {
  const [importOpen, setImportOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [adjustBatch, setAdjustBatch] = useState<Batch | null>(null)
  const [medId, setMedId] = useState('')
  const [txType, setTxType] = useState<StockTxType | ''>('')
  const [page, setPage] = useState(1)

  const { data: meds } = useMedicines({ limit: 100 })
  const low = useLowStock()
  const near = useNearExpiry(30)
  const stock = useMedicineStock(medId)
  const tx = useTransactions({ page, limit: LIMIT, type: txType || undefined })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kho thuốc</h1>
          <p className="text-sm text-muted-foreground">Nhập/xuất lô, tồn kho, cảnh báo hết hàng & hết hạn</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setExportOpen(true)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"><Download className="size-4" /> Xuất kho</button>
          <button onClick={() => setImportOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"><Upload className="size-4" /> Nhập kho</button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4">
          <div className="mb-2 flex items-center gap-2 font-semibold text-amber-600"><AlertTriangle className="size-4" /> Sắp hết hàng ({low.data?.length ?? 0})</div>
          <div className="max-h-52 space-y-1 overflow-auto text-sm">
            {(low.data ?? []).length === 0 && <p className="text-muted-foreground">Không có.</p>}
            {(low.data ?? []).map((m) => (
              <div key={m.medicineId} className="flex justify-between border-b py-1 last:border-0">
                <span>{m.name}</span>
                <span className="text-muted-foreground">tồn {m.currentStock}/{m.minStock} · thiếu <b className="text-destructive">{m.shortage}</b></span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="mb-2 flex items-center gap-2 font-semibold text-red-500"><Clock className="size-4" /> Sắp hết hạn ≤30 ngày ({near.data?.length ?? 0})</div>
          <div className="max-h-52 space-y-1 overflow-auto text-sm">
            {(near.data ?? []).length === 0 && <p className="text-muted-foreground">Không có.</p>}
            {(near.data ?? []).map((b) => (
              <div key={b.batchId} className="flex justify-between border-b py-1 last:border-0">
                <span>{b.medicineName} · lô {b.lotNumber}</span>
                <span className="text-muted-foreground">còn {b.quantityRemaining} · <b className={b.daysUntilExpiry <= 7 ? 'text-destructive' : ''}>{b.daysUntilExpiry} ngày</b></span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Tra tồn kho</span>
          <select value={medId} onChange={(e) => setMedId(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
            <option value="">— Chọn thuốc —</option>
            {(meds?.items ?? []).map((m) => <option key={m.medicineId} value={m.medicineId}>{m.name}</option>)}
          </select>
          {stock.data && <span className="text-sm text-muted-foreground">Tổng tồn: <b className="text-foreground">{stock.data.totalRemaining}</b></span>}
        </div>
        {medId && stock.data && (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Lô</th>
                  <th className="px-3 py-2 font-medium">Hạn dùng</th>
                  <th className="px-3 py-2 font-medium">Nhập</th>
                  <th className="px-3 py-2 font-medium">Còn</th>
                  <th className="px-3 py-2 font-medium">Giá vốn</th>
                  <th className="px-3 py-2 font-medium">Còn (ngày)</th>
                  <th className="px-3 py-2 text-right font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {stock.data.batches.map((b) => (
                  <tr key={b.batchId} className="border-b last:border-0">
                    <td className="px-3 py-2 font-medium">{b.lotNumber}</td>
                    <td className="px-3 py-2">{formatDate(b.expiryDate)}</td>
                    <td className="px-3 py-2">{b.quantityIn}</td>
                    <td className="px-3 py-2">{b.quantityRemaining}</td>
                    <td className="px-3 py-2">{formatMoney(b.costPrice)}</td>
                    <td className="px-3 py-2"><span className={b.daysUntilExpiry <= 7 ? 'text-destructive' : ''}>{b.daysUntilExpiry}</span></td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={() => setAdjustBatch(b)} className="rounded-md border px-2 py-1 text-xs hover:bg-muted">Điều chỉnh</button>
                    </td>
                  </tr>
                ))}
                {stock.data.batches.length === 0 && <tr><td colSpan={7} className="px-3 py-3 text-center text-muted-foreground">Chưa có lô nào.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="text-sm font-semibold">Lịch sử giao dịch</span>
          <select value={txType} onChange={(e) => { setTxType(e.target.value as StockTxType | ''); setPage(1) }} className="rounded-lg border bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring">
            <option value="">Tất cả loại</option>
            {Object.values(TX_TYPES).map((t) => <option key={t} value={t}>{TX_LABELS[t]}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Thời gian</th>
                <th className="px-4 py-3 font-medium">Loại</th>
                <th className="px-4 py-3 font-medium">Thuốc</th>
                <th className="px-4 py-3 font-medium">Lô</th>
                <th className="px-4 py-3 font-medium">SL</th>
                <th className="px-4 py-3 font-medium">Lý do</th>
                <th className="px-4 py-3 font-medium">Người thực hiện</th>
              </tr>
            </thead>
            <tbody>
              {tx.isLoading && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
              {!tx.isLoading && (tx.data?.items ?? []).map((t) => (
                <tr key={t.stockTransactionId} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(t.createdAt)}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TX_BADGE[t.type]}`}>{TX_LABELS[t.type]}</span></td>
                  <td className="px-4 py-3">{t.medicineName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.lotNumber ?? '—'}</td>
                  <td className="px-4 py-3">{t.quantity}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.reason ?? '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.createdByName ?? 'Hệ thống'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(tx.data?.meta.total ?? 0) > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">{tx.data?.meta.total} giao dịch</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /> Trước</button>
              <span className="text-muted-foreground">Trang {page}/{tx.data?.meta.totalPages ?? 1}</span>
              <button disabled={page >= (tx.data?.meta.totalPages ?? 1)} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40">Sau <ChevronRight className="size-4" /></button>
            </div>
          </div>
        )}
      </div>

      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
      <ExportDialog open={exportOpen} onClose={() => setExportOpen(false)} />
      <AdjustDialog batch={adjustBatch} onClose={() => setAdjustBatch(null)} />
    </div>
  )
}

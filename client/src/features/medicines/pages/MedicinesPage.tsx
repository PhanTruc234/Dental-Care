import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight, Pencil, Pill, Plus, Power, Search } from 'lucide-react'
import { formatMoney } from '@/lib/formatMoney'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useMedicines } from '../hooks/useMedicines'
import { useToggleMedicine } from '../hooks/useToggleMedicine'
import { MedicineDialog } from '../components/MedicineDialog'
import { MEDICINE_UNITS, UNIT_LABELS, type MedicineItem, type MedicineUnit } from '../types'

const LIMIT = 10

export default function MedicinesPage() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [unit, setUnit] = useState<MedicineUnit | ''>('')
  const [active, setActive] = useState('')
  const search = useDebounce(searchInput.trim(), 400)
  const toggle = useToggleMedicine()
  const [dialog, setDialog] = useState<{ open: boolean; medicine: MedicineItem | null }>({ open: false, medicine: null })

  useEffect(() => setPage(1), [search, unit, active])

  const { data, isLoading, isError } = useMedicines({
    page,
    limit: LIMIT,
    search: search || undefined,
    unit: unit || undefined,
    isActive: active === '' ? undefined : active === 'true',
  })
  const items = data?.items ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Danh mục thuốc</h1>
          <p className="text-sm text-muted-foreground">Quản lý thuốc và giá bán (tồn kho ở mục Kho thuốc)</p>
        </div>
        <button onClick={() => setDialog({ open: true, medicine: null })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">
          <Plus className="size-4" /> Thêm thuốc
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Tìm thuốc" className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select value={unit} onChange={(e) => setUnit(e.target.value as MedicineUnit | '')} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả đơn vị</option>
          {Object.values(MEDICINE_UNITS).map((u) => <option key={u} value={u}>{UNIT_LABELS[u]}</option>)}
        </select>
        <select value={active} onChange={(e) => setActive(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang bán</option>
          <option value="false">Ngừng</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Mã</th>
                <th className="px-4 py-3 font-medium">Tên</th>
                <th className="px-4 py-3 font-medium">Đơn vị</th>
                <th className="px-4 py-3 font-medium">Giá bán</th>
                <th className="px-4 py-3 font-medium">Tồn tối thiểu</th>
                <th className="px-4 py-3 font-medium">NSX</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
              {!isLoading && items.map((m) => (
                <tr key={m.medicineId} className="border-b transition last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{m.code}</td>
                  <td className="px-4 py-3">{m.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{UNIT_LABELS[m.unit]}</td>
                  <td className="px-4 py-3">{formatMoney(m.sellingPrice)}</td>
                  <td className="px-4 py-3">{m.minStock}</td>
                  <td className="px-4 py-3 text-muted-foreground">{m.manufacturer?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    {m.isActive
                      ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Đang bán</span>
                      : <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Ngừng</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setDialog({ open: true, medicine: m })} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary hover:bg-muted">
                        <Pencil className="size-3.5" /> Sửa
                      </button>
                      <button onClick={() => toggle.mutate({ id: m.medicineId, isActive: !m.isActive }, { onError: (e) => toast.error(e.message ?? 'Lỗi') })} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs hover:bg-muted">
                        <Power className="size-3.5" /> {m.isActive ? 'Ngừng' : 'Bật'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && isError && <div className="p-8 text-center text-sm text-destructive">Không tải được thuốc.</div>}
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"><Pill className="size-6" /></span>
            <p className="font-medium">Chưa có thuốc</p>
          </div>
        )}
        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">{total} thuốc</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /> Trước</button>
              <span className="text-muted-foreground">Trang {page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40">Sau <ChevronRight className="size-4" /></button>
            </div>
          </div>
        )}
      </div>

      <MedicineDialog open={dialog.open} medicine={dialog.medicine} onClose={() => setDialog({ open: false, medicine: null })} />
    </div>
  )
}

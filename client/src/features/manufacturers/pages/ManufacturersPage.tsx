import { useState } from 'react'
import { toast } from 'sonner'
import { Factory, Pencil, Plus, Power, Search, Trash2 } from 'lucide-react'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { ManufacturerDialog } from '../components/ManufacturerDialog'
import { useDeleteManufacturer } from '../hooks/useDeleteManufacturer'
import { useManufacturers } from '../hooks/useManufacturers'
import { useToggleManufacturer } from '../hooks/useToggleManufacturer'
import type { Manufacturer } from '../types'

export default function ManufacturersPage() {
  const [searchInput, setSearchInput] = useState('')
  const [active, setActive] = useState('')
  const search = useDebounce(searchInput.trim(), 400)
  const { data: items = [], isLoading, isError } = useManufacturers({
    search: search || undefined,
    isActive: active === '' ? undefined : active === 'true',
  })
  const toggle = useToggleManufacturer()
  const del = useDeleteManufacturer()
  const [dialog, setDialog] = useState<{ open: boolean; manufacturer: Manufacturer | null }>({ open: false, manufacturer: null })

  const onDelete = (m: Manufacturer) => {
    if (m.medicineCount > 0) return toast.error(`Nhà sản xuất còn ${m.medicineCount} thuốc, không thể xoá`)
    if (!window.confirm(`Xoá nhà sản xuất "${m.name}"?`)) return
    del.mutate(m.manufacturerId, { onSuccess: () => toast.success('Đã xoá'), onError: (e) => toast.error(e.message ?? 'Xoá thất bại') })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Nhà sản xuất</h1>
          <p className="text-sm text-muted-foreground">Quản lý nhà sản xuất thuốc dùng trong danh mục thuốc</p>
        </div>
        <button onClick={() => setDialog({ open: true, manufacturer: null })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">
          <Plus className="size-4" /> Thêm nhà sản xuất
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Tìm nhà sản xuất" className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select value={active} onChange={(e) => setActive(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang dùng</option>
          <option value="false">Ngừng</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Tên</th>
                <th className="px-4 py-3 font-medium">Quốc gia</th>
                <th className="px-4 py-3 font-medium">Số thuốc</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
              {!isLoading && items.map((m) => (
                <tr key={m.manufacturerId} className="border-b transition last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{m.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{m.country ?? '—'}</td>
                  <td className="px-4 py-3">{m.medicineCount}</td>
                  <td className="px-4 py-3">
                    {m.isActive
                      ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Đang dùng</span>
                      : <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Ngừng</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setDialog({ open: true, manufacturer: m })} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary hover:bg-muted">
                        <Pencil className="size-3.5" /> Sửa
                      </button>
                      <button
                        onClick={() => toggle.mutate({ id: m.manufacturerId, isActive: !m.isActive }, { onError: (e) => toast.error(e.message ?? 'Lỗi') })}
                        className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs hover:bg-muted"
                      >
                        <Power className="size-3.5" /> {m.isActive ? 'Ngừng' : 'Bật'}
                      </button>
                      <button onClick={() => onDelete(m)} className="inline-flex items-center gap-1 rounded-md border border-destructive/40 px-2.5 py-1 text-xs text-destructive hover:bg-destructive/10">
                        <Trash2 className="size-3.5" /> Xoá
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && isError && <div className="p-8 text-center text-sm text-destructive">Không tải được nhà sản xuất.</div>}
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"><Factory className="size-6" /></span>
            <p className="font-medium">Chưa có nhà sản xuất</p>
          </div>
        )}
      </div>

      <ManufacturerDialog open={dialog.open} manufacturer={dialog.manufacturer} onClose={() => setDialog({ open: false, manufacturer: null })} />
    </div>
  )
}

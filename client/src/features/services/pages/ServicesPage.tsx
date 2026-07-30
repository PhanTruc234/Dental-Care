import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight, Pencil, Plus, Power, Search } from 'lucide-react'
import { formatMoney } from '@/lib/formatMoney'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useCategories } from '@/features/service-categories'
import { useServices } from '../hooks/useServices'
import { useToggleService } from '../hooks/useToggleService'
import { ServiceDialog } from '../components/ServiceDialog'
import type { ServiceItem } from '../types'

const LIMIT = 10

export default function ServicesPage() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [active, setActive] = useState('')
  const search = useDebounce(searchInput.trim(), 400)
  const { data: categories = [] } = useCategories()
  const toggle = useToggleService()
  const [dialog, setDialog] = useState<{ open: boolean; service: ServiceItem | null }>({ open: false, service: null })

  useEffect(() => setPage(1), [search, categoryId, active])

  const { data, isLoading, isError } = useServices({
    page,
    limit: LIMIT,
    search: search || undefined,
    categoryId: categoryId || undefined,
    isActive: active === '' ? undefined : active === 'true',
  })
  const items = data?.items ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dịch vụ & Bảng giá</h1>
          <p className="text-sm text-muted-foreground">Quản lý dịch vụ khám chữa và giá niêm yết</p>
        </div>
        <button onClick={() => setDialog({ open: true, service: null })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">
          <Plus className="size-4" /> Thêm dịch vụ
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Tìm dịch vụ" className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c.serviceCategoryId} value={c.serviceCategoryId}>{c.name}</option>)}
        </select>
        <select value={active} onChange={(e) => setActive(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang cung cấp</option>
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
                <th className="px-4 py-3 font-medium">Danh mục</th>
                <th className="px-4 py-3 font-medium">Giá</th>
                <th className="px-4 py-3 font-medium">Thời lượng</th>
                <th className="px-4 py-3 font-medium">Hoa hồng</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
              {!isLoading && items.map((s) => (
                <tr key={s.serviceId} className="border-b transition last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{s.code}</td>
                  <td className="px-4 py-3">{s.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.category.name}</td>
                  <td className="px-4 py-3">{formatMoney(s.price)}</td>
                  <td className="px-4 py-3">{s.duration}′</td>
                  <td className="px-4 py-3">{(s.commissionRate * 100).toFixed(0)}%</td>
                  <td className="px-4 py-3">
                    {s.isActive
                      ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Đang cung cấp</span>
                      : <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Ngừng</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setDialog({ open: true, service: s })} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary hover:bg-muted">
                        <Pencil className="size-3.5" /> Sửa
                      </button>
                      <button
                        onClick={() => toggle.mutate({ id: s.serviceId, isActive: !s.isActive }, { onError: (e) => toast.error(e.message ?? 'Lỗi') })}
                        className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs hover:bg-muted"
                      >
                        <Power className="size-3.5" /> {s.isActive ? 'Ngừng' : 'Bật'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && isError && <div className="p-8 text-center text-sm text-destructive">Không tải được dịch vụ.</div>}
        {!isLoading && !isError && items.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">Chưa có dịch vụ.</div>}
        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">{total} dịch vụ</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /> Trước</button>
              <span className="text-muted-foreground">Trang {page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40">Sau <ChevronRight className="size-4" /></button>
            </div>
          </div>
        )}
      </div>

      <ServiceDialog open={dialog.open} service={dialog.service} onClose={() => setDialog({ open: false, service: null })} />
    </div>
  )
}

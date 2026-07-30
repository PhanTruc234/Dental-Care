import { useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Search, Tag, Trash2 } from 'lucide-react'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useCategories } from '../hooks/useCategories'
import { useDeleteCategory } from '../hooks/useDeleteCategory'
import { CategoryDialog } from '../components/CategoryDialog'
import type { ServiceCategory } from '../types'

export default function ServiceCategoriesPage() {
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput.trim(), 400)
  const { data: items = [], isLoading, isError } = useCategories(search || undefined)
  const del = useDeleteCategory()
  const [dialog, setDialog] = useState<{ open: boolean; category: ServiceCategory | null }>({ open: false, category: null })

  const onDelete = (c: ServiceCategory) => {
    if (c.serviceCount > 0) return toast.error(`Danh mục còn ${c.serviceCount} dịch vụ, không thể xoá`)
    if (!window.confirm(`Xoá danh mục "${c.name}"?`)) return
    del.mutate(c.serviceCategoryId, { onSuccess: () => toast.success('Đã xoá'), onError: (e) => toast.error(e.message ?? 'Xoá thất bại') })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Danh mục dịch vụ</h1>
          <p className="text-sm text-muted-foreground">Nhóm các dịch vụ khám chữa (Chỉnh nha, Cấy ghép…)</p>
        </div>
        <button onClick={() => setDialog({ open: true, category: null })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">
          <Plus className="size-4" /> Thêm danh mục
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Tìm danh mục" className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <th className="px-4 py-3 font-medium">Tên</th>
              <th className="px-4 py-3 font-medium">Mô tả</th>
              <th className="px-4 py-3 font-medium">Số dịch vụ</th>
              <th className="px-4 py-3 text-right font-medium">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>
            )}
            {!isLoading && items.map((c) => (
              <tr key={c.serviceCategoryId} className="border-b transition last:border-0 hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.description ?? '—'}</td>
                <td className="px-4 py-3">{c.serviceCount}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setDialog({ open: true, category: c })} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary hover:bg-muted">
                      <Pencil className="size-3.5" /> Sửa
                    </button>
                    <button onClick={() => onDelete(c)} className="inline-flex items-center gap-1 rounded-md border border-destructive/40 px-2.5 py-1 text-xs text-destructive hover:bg-destructive/10">
                      <Trash2 className="size-3.5" /> Xoá
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!isLoading && isError && <div className="p-8 text-center text-sm text-destructive">Không tải được danh mục.</div>}
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"><Tag className="size-6" /></span>
            <p className="font-medium">Chưa có danh mục</p>
          </div>
        )}
      </div>

      <CategoryDialog open={dialog.open} category={dialog.category} onClose={() => setDialog({ open: false, category: null })} />
    </div>
  )
}

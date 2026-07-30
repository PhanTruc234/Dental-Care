import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { categorySchema, type CategoryValues } from '../schemas/category.schema'
import { useCreateCategory } from '../hooks/useCreateCategory'
import { useUpdateCategory } from '../hooks/useUpdateCategory'
import type { ServiceCategory } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function CategoryDialog({ open, onClose, category }: { open: boolean; onClose: () => void; category: ServiceCategory | null }) {
  const isEdit = !!category
  const create = useCreateCategory()
  const update = useUpdateCategory(category?.serviceCategoryId ?? '')
  const pending = create.isPending || update.isPending
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryValues>({ resolver: zodResolver(categorySchema), defaultValues: { name: '', description: '' } })

  useEffect(() => {
    if (open) reset({ name: category?.name ?? '', description: category?.description ?? '' })
  }, [open, category, reset])

  const onSubmit = (v: CategoryValues) => {
    const body = { name: v.name, description: v.description || undefined }
    const opts = { onSuccess: () => { toast.success(isEdit ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục'); onClose() }, onError: (e: { message?: string }) => toast.error(e.message ?? 'Thất bại') }
    if (isEdit) update.mutate(body, opts)
    else create.mutate(body, opts)
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Sửa danh mục dịch vụ' : 'Thêm danh mục dịch vụ'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="text-sm font-medium">Tên danh mục *</label>
          <input {...register('name')} placeholder="VD: Chỉnh nha" className={inputCls} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Mô tả</label>
          <textarea rows={2} {...register('description')} className={inputCls} />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button type="submit" disabled={pending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {pending ? 'Đang lưu…' : isEdit ? 'Lưu' : 'Thêm'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

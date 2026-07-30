import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useCategories } from '@/features/service-categories'
import { serviceFormSchema, serviceToPayload, type ServiceFormValues } from '../schemas/service.schema'
import { useCreateService } from '../hooks/useCreateService'
import { useUpdateService } from '../hooks/useUpdateService'
import type { ServiceItem } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function ServiceDialog({ open, onClose, service }: { open: boolean; onClose: () => void; service: ServiceItem | null }) {
  const isEdit = !!service
  const { data: categories = [] } = useCategories()
  const create = useCreateService()
  const update = useUpdateService(service?.serviceId ?? '')
  const pending = create.isPending || update.isPending
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceFormValues>({ resolver: zodResolver(serviceFormSchema) })

  useEffect(() => {
    if (open)
      reset({
        serviceCategoryId: service?.category.serviceCategoryId ?? '',
        name: service?.name ?? '',
        description: service?.description ?? '',
        price: service?.price ?? 0,
        duration: service?.duration ?? 30,
        commissionPct: service ? Math.round(service.commissionRate * 100) : 0,
      })
  }, [open, service, reset])

  const onSubmit = (v: ServiceFormValues) => {
    const opts = { onSuccess: () => { toast.success(isEdit ? 'Đã cập nhật dịch vụ' : 'Đã thêm dịch vụ'); onClose() }, onError: (e: { message?: string }) => toast.error(e.message ?? 'Thất bại') }
    if (isEdit) update.mutate(serviceToPayload(v), opts)
    else create.mutate(serviceToPayload(v), opts)
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Sửa dịch vụ' : 'Thêm dịch vụ'} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Danh mục *</label>
          <select {...register('serviceCategoryId')} className={`${inputCls} bg-background`}>
            <option value="">— Chọn danh mục —</option>
            {categories.map((c) => (
              <option key={c.serviceCategoryId} value={c.serviceCategoryId}>{c.name}</option>
            ))}
          </select>
          {errors.serviceCategoryId && <p className="text-xs text-destructive">{errors.serviceCategoryId.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Tên dịch vụ *</label>
          <input {...register('name')} placeholder="VD: Niềng răng mắc cài" className={inputCls} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Giá (đ) *</label>
          <input type="number" {...register('price', { valueAsNumber: true })} className={inputCls} />
          {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Thời lượng (phút) *</label>
          <input type="number" {...register('duration', { valueAsNumber: true })} className={inputCls} />
          {errors.duration && <p className="text-xs text-destructive">{errors.duration.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Hoa hồng (%)</label>
          <input type="number" step="0.1" {...register('commissionPct', { valueAsNumber: true })} className={inputCls} />
          {errors.commissionPct && <p className="text-xs text-destructive">{errors.commissionPct.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Mô tả</label>
          <textarea rows={2} {...register('description')} className={inputCls} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button type="submit" disabled={pending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {pending ? 'Đang lưu…' : isEdit ? 'Lưu' : 'Thêm'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

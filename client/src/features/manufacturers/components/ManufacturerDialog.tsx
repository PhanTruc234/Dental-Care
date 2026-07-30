import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { manufacturerSchema, type ManufacturerValues } from '../schemas/manufacturer.schema'
import { useCreateManufacturer } from '../hooks/useCreateManufacturer'
import { useUpdateManufacturer } from '../hooks/useUpdateManufacturer'
import type { Manufacturer, ManufacturerPayload } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function ManufacturerDialog({ open, onClose, manufacturer }: { open: boolean; onClose: () => void; manufacturer: Manufacturer | null }) {
  const isEdit = !!manufacturer
  const create = useCreateManufacturer()
  const update = useUpdateManufacturer(manufacturer?.manufacturerId ?? '')
  const pending = create.isPending || update.isPending
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ManufacturerValues>({ resolver: zodResolver(manufacturerSchema), defaultValues: { name: '', country: '' } })

  useEffect(() => {
    if (open) reset({ name: manufacturer?.name ?? '', country: manufacturer?.country ?? '' })
  }, [open, manufacturer, reset])

  const onSubmit = (v: ManufacturerValues) => {
    const body: ManufacturerPayload = {
      name: v.name,
      country: v.country ? v.country : isEdit ? null : undefined,
    }
    const opts = {
      onSuccess: () => {
        toast.success(isEdit ? 'Đã cập nhật nhà sản xuất' : 'Đã thêm nhà sản xuất')
        onClose()
      },
      onError: (e: { message?: string }) => toast.error(e.message ?? 'Thất bại'),
    }
    if (isEdit) update.mutate(body, opts)
    else create.mutate(body, opts)
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Sửa nhà sản xuất' : 'Thêm nhà sản xuất'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="text-sm font-medium">Tên nhà sản xuất *</label>
          <input {...register('name')} placeholder="VD: DHG Pharma" className={inputCls} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Quốc gia</label>
          <input {...register('country')} placeholder="VD: Việt Nam" className={inputCls} />
          {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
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

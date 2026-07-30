import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useManufacturers } from '@/features/manufacturers'
import { medicineFormSchema, medicineToPayload, type MedicineFormValues } from '../schemas/medicine.schema'
import { useCreateMedicine } from '../hooks/useCreateMedicine'
import { useUpdateMedicine } from '../hooks/useUpdateMedicine'
import { MEDICINE_UNITS, UNIT_LABELS, type MedicineItem } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function MedicineDialog({ open, onClose, medicine }: { open: boolean; onClose: () => void; medicine: MedicineItem | null }) {
  const isEdit = !!medicine
  const { data: manufacturers = [] } = useManufacturers(isEdit ? undefined : { isActive: true })
  const create = useCreateMedicine()
  const update = useUpdateMedicine(medicine?.medicineId ?? '')
  const pending = create.isPending || update.isPending
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MedicineFormValues>({ resolver: zodResolver(medicineFormSchema) })

  useEffect(() => {
    if (open)
      reset({
        name: medicine?.name ?? '',
        unit: medicine?.unit ?? 'TABLET',
        sellingPrice: medicine?.sellingPrice ?? 0,
        minStock: medicine?.minStock ?? 0,
        manufacturerId: medicine?.manufacturer?.manufacturerId ?? '',
      })
  }, [open, medicine, reset])

  const onSubmit = (v: MedicineFormValues) => {
    const opts = { onSuccess: () => { toast.success(isEdit ? 'Đã cập nhật thuốc' : 'Đã thêm thuốc'); onClose() }, onError: (e: { message?: string }) => toast.error(e.message ?? 'Thất bại') }
    if (isEdit) update.mutate(medicineToPayload(v), opts)
    else create.mutate(medicineToPayload(v), opts)
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Sửa thuốc' : 'Thêm thuốc'} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Tên thuốc *</label>
          <input {...register('name')} placeholder="VD: Paracetamol 500mg" className={inputCls} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Đơn vị *</label>
          <select {...register('unit')} className={`${inputCls} bg-background`}>
            {Object.values(MEDICINE_UNITS).map((u) => <option key={u} value={u}>{UNIT_LABELS[u]}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Nhà sản xuất</label>
          <select {...register('manufacturerId')} className={`${inputCls} bg-background`}>
            <option value="">— Không —</option>
            {manufacturers.map((m) => <option key={m.manufacturerId} value={m.manufacturerId}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Giá bán (đ) *</label>
          <input type="number" {...register('sellingPrice', { valueAsNumber: true })} className={inputCls} />
          {errors.sellingPrice && <p className="text-xs text-destructive">{errors.sellingPrice.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Tồn kho tối thiểu</label>
          <input type="number" {...register('minStock', { valueAsNumber: true })} className={inputCls} />
          {errors.minStock && <p className="text-xs text-destructive">{errors.minStock.message}</p>}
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

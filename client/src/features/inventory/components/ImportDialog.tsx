import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useMedicines } from '@/features/medicines'
import { importSchema, type ImportValues } from '../schemas/inventory.schema'
import { useImportBatch } from '../hooks/useImportBatch'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function ImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: meds } = useMedicines({ limit: 100, isActive: true })
  const imp = useImportBatch()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ImportValues>({ resolver: zodResolver(importSchema) })

  useEffect(() => {
    if (open) reset({ medicineId: '', lotNumber: '', expiryDate: '', quantity: 0, costPrice: 0, reason: '' })
  }, [open, reset])

  const onSubmit = (v: ImportValues) =>
    imp.mutate({ ...v, reason: v.reason || undefined }, {
      onSuccess: () => { toast.success('Nhập lô thành công'); onClose() },
      onError: (e) => toast.error(e.message ?? 'Nhập kho thất bại'),
    })

  return (
    <Modal open={open} onClose={onClose} title="Nhập kho" maxWidth="max-w-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Thuốc *</label>
          <select {...register('medicineId')} className={`${inputCls} bg-background`}>
            <option value="">— Chọn thuốc —</option>
            {(meds?.items ?? []).map((m) => <option key={m.medicineId} value={m.medicineId}>{m.name}</option>)}
          </select>
          {errors.medicineId && <p className="text-xs text-destructive">{errors.medicineId.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Số lô *</label>
          <input {...register('lotNumber')} placeholder="LOT2026A" className={inputCls} />
          {errors.lotNumber && <p className="text-xs text-destructive">{errors.lotNumber.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Hạn dùng *</label>
          <input type="date" min={dayjs().add(1, 'day').format('YYYY-MM-DD')} {...register('expiryDate')} className={inputCls} />
          {errors.expiryDate && <p className="text-xs text-destructive">{errors.expiryDate.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Số lượng *</label>
          <input type="number" {...register('quantity', { valueAsNumber: true })} className={inputCls} />
          {errors.quantity && <p className="text-xs text-destructive">{errors.quantity.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Giá vốn / đơn vị *</label>
          <input type="number" {...register('costPrice', { valueAsNumber: true })} className={inputCls} />
          {errors.costPrice && <p className="text-xs text-destructive">{errors.costPrice.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Ghi chú (số hoá đơn NCC…)</label>
          <input {...register('reason')} className={inputCls} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button type="submit" disabled={imp.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {imp.isPending ? 'Đang nhập…' : 'Nhập lô'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

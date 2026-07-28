import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useMedicines } from '@/features/medicines'
import { exportSchema, type ExportValues } from '../schemas/inventory.schema'
import { useExportStock } from '../hooks/useInventory'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function ExportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: meds } = useMedicines({ limit: 100, isActive: true })
  const exp = useExportStock()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ExportValues>({ resolver: zodResolver(exportSchema) })

  useEffect(() => {
    if (open) reset({ medicineId: '', quantity: 0, reason: '' })
  }, [open, reset])

  const onSubmit = (v: ExportValues) =>
    exp.mutate({ ...v, reason: v.reason || undefined }, {
      onSuccess: () => { toast.success('Xuất kho thành công (FEFO)'); onClose() },
      onError: (e) => toast.error(e.message ?? 'Xuất kho thất bại'),
    })

  return (
    <Modal open={open} onClose={onClose} title="Xuất kho">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div>
          <label className="text-sm font-medium">Thuốc *</label>
          <select {...register('medicineId')} className={`${inputCls} bg-background`}>
            <option value="">— Chọn thuốc —</option>
            {(meds?.items ?? []).map((m) => <option key={m.medicineId} value={m.medicineId}>{m.name}</option>)}
          </select>
          {errors.medicineId && <p className="text-xs text-destructive">{errors.medicineId.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Số lượng *</label>
          <input type="number" {...register('quantity', { valueAsNumber: true })} className={inputCls} />
          {errors.quantity && <p className="text-xs text-destructive">{errors.quantity.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Lý do (bán lẻ, huỷ…)</label>
          <input {...register('reason')} className={inputCls} />
        </div>
        <p className="text-xs text-muted-foreground">Hệ thống tự trừ theo lô hết hạn gần nhất (FEFO).</p>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button type="submit" disabled={exp.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {exp.isPending ? 'Đang xuất…' : 'Xuất kho'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

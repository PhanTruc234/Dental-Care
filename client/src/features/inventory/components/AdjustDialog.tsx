import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { adjustSchema, type AdjustValues } from '../schemas/inventory.schema'
import { useAdjustStock } from '../hooks/useAdjustStock'
import type { Batch } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function AdjustDialog({ batch, onClose }: { batch: Batch | null; onClose: () => void }) {
  const adjust = useAdjustStock()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AdjustValues>({ resolver: zodResolver(adjustSchema) })

  useEffect(() => {
    if (batch) reset({ newQuantity: batch.quantityRemaining, reason: '' })
  }, [batch, reset])

  const onSubmit = (v: AdjustValues) => {
    if (!batch) return
    adjust.mutate({ batchId: batch.batchId, newQuantity: v.newQuantity, reason: v.reason }, {
      onSuccess: () => { toast.success('Đã điều chỉnh tồn kho'); onClose() },
      onError: (e) => toast.error(e.message ?? 'Điều chỉnh thất bại'),
    })
  }

  return (
    <Modal open={!!batch} onClose={onClose} title="Điều chỉnh tồn kho">
      {batch && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Lô <b className="text-foreground">{batch.lotNumber}</b> · tồn hiện tại <b className="text-foreground">{batch.quantityRemaining}</b>
          </p>
          <div>
            <label className="text-sm font-medium">Số lượng thực tế *</label>
            <input type="number" {...register('newQuantity', { valueAsNumber: true })} className={inputCls} />
            {errors.newQuantity && <p className="text-xs text-destructive">{errors.newQuantity.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Lý do *</label>
            <input {...register('reason')} placeholder="Kiểm kê lệch / Hỏng / Hết hạn" className={inputCls} />
            {errors.reason && <p className="text-xs text-destructive">{errors.reason.message}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
            <button type="submit" disabled={adjust.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
              {adjust.isPending ? 'Đang lưu…' : 'Điều chỉnh'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

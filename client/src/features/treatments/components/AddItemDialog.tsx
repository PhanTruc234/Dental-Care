import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useServices } from '@/features/services'
import { useAddItem } from '../hooks/useTreatments'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function AddItemDialog({ recordId, open, onClose }: { recordId: string; open: boolean; onClose: () => void }) {
  const { data: services } = useServices({ limit: 100, isActive: true })
  const add = useAddItem(recordId)
  const [serviceId, setServiceId] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => { if (open) { setServiceId(''); setQuantity(1) } }, [open])

  const submit = () => {
    if (!serviceId) return toast.error('Chọn dịch vụ')
    add.mutate({ serviceId, quantity }, {
      onSuccess: () => { toast.success('Đã thêm dịch vụ'); onClose() },
      onError: (e) => toast.error(e.message ?? 'Thất bại'),
    })
  }

  return (
    <Modal open={open} onClose={onClose} title="Thêm dịch vụ">
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">Dịch vụ *</label>
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className={`${inputCls} bg-background`}>
            <option value="">— Chọn dịch vụ —</option>
            {(services?.items ?? []).map((s) => <option key={s.serviceId} value={s.serviceId}>{s.name} ({new Intl.NumberFormat('vi-VN').format(s.price)}đ)</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Số lượng</label>
          <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={inputCls} />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button onClick={submit} disabled={add.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {add.isPending ? 'Đang thêm…' : 'Thêm'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

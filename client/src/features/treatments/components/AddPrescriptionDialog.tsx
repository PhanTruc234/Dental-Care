import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { TriangleAlert } from 'lucide-react'
import { Modal } from '@/shared/components/Modal'
import { useMedicines } from '@/features/medicines'
import { useAddPrescription } from '../hooks/useTreatments'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function AddPrescriptionDialog({ recordId, open, onClose }: { recordId: string; open: boolean; onClose: () => void }) {
  const { data: meds } = useMedicines({ limit: 100, isActive: true })
  const add = useAddPrescription(recordId)
  const [medicineId, setMedicineId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [dosage, setDosage] = useState('')
  const [instruction, setInstruction] = useState('')
  const [allergy, setAllergy] = useState<string | null>(null) // cảnh báo dị ứng -> hỏi xác nhận

  useEffect(() => { if (open) { setMedicineId(''); setQuantity(1); setDosage(''); setInstruction(''); setAllergy(null) } }, [open])

  const doAdd = (confirmAllergy: boolean) => {
    if (!medicineId) return toast.error('Chọn thuốc')
    if (!dosage.trim()) return toast.error('Nhập liều dùng')
    add.mutate(
      { medicineId, quantity, dosage: dosage.trim(), instruction: instruction || undefined, confirmAllergy },
      {
        onSuccess: () => { toast.success('Đã kê thuốc'); onClose() },
        onError: (e) => {
          if (e.details?.reason === 'ALLERGY_WARNING') setAllergy(e.message ?? 'Bệnh nhân dị ứng thuốc này')
          else toast.error(e.message ?? 'Kê thuốc thất bại')
        },
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Kê thuốc">
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">Thuốc *</label>
          <select value={medicineId} onChange={(e) => { setMedicineId(e.target.value); setAllergy(null) }} className={`${inputCls} bg-background`}>
            <option value="">— Chọn thuốc —</option>
            {(meds?.items ?? []).map((m) => <option key={m.medicineId} value={m.medicineId}>{m.name}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Số lượng</label>
            <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={inputCls} />
          </div>
          <div>
            <label className="text-sm font-medium">Liều dùng *</label>
            <input value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="2 viên/ngày" className={inputCls} />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Hướng dẫn</label>
          <input value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Uống sau ăn" className={inputCls} />
        </div>

        {allergy && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <div>
              {allergy}
              <div className="mt-2 flex gap-2">
                <button onClick={() => setAllergy(null)} className="rounded-md border px-3 py-1 text-xs">Chọn thuốc khác</button>
                <button onClick={() => doAdd(true)} disabled={add.isPending} className="rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-white">Vẫn kê</button>
              </div>
            </div>
          </div>
        )}

        {!allergy && (
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
            <button onClick={() => doAdd(false)} disabled={add.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
              {add.isPending ? 'Đang kê…' : 'Kê thuốc'}
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}

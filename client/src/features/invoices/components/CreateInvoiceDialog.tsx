import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { formatMoney } from '@/lib/formatMoney'
import { useMedicines } from '@/features/medicines'
import { usePatients } from '@/features/patients/hooks/usePatients'
import { Modal } from '@/shared/components/Modal'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { TreatmentRecordCombobox } from './TreatmentRecordCombobox'
import { useCreateFromTreatment } from '../hooks/useCreateFromTreatment'
import { useCreateRetailInvoice } from '../hooks/useCreateRetailInvoice'
import type { InvoiceError } from '../types'

type Mode = 'TREATMENT' | 'RETAIL'
type RetailLine = { medicineId: string; quantity: number }

const inputClass = 'w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function CreateInvoiceDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('TREATMENT')
  const [treatmentRecordId, setTreatmentRecordId] = useState('')
  const [patientSearch, setPatientSearch] = useState('')
  const [patientId, setPatientId] = useState('')
  const [discount, setDiscount] = useState('0')
  const [lines, setLines] = useState<RetailLine[]>([{ medicineId: '', quantity: 1 }])
  const patientQuery = useDebounce(patientSearch.trim(), 350)

  const patients = usePatients({ page: 1, limit: 100, search: patientQuery || undefined })
  const medicines = useMedicines({ page: 1, limit: 100, isActive: true })
  const createTreatment = useCreateFromTreatment()
  const createRetail = useCreateRetailInvoice()
  const pending = createTreatment.isPending || createRetail.isPending

  const fail = (error: InvoiceError) => toast.error(error.message ?? 'Không thể lập hóa đơn')
  const done = (invoiceId: string) => {
    toast.success('Đã lập hóa đơn')
    onClose()
    navigate(`/admin/invoices/${invoiceId}`)
  }

  const submit = () => {
    const parsedDiscount = Number(discount || 0)
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
      toast.error('Giảm giá không hợp lệ')
      return
    }

    if (mode === 'TREATMENT') {
      if (!treatmentRecordId) {
        toast.error('Vui lòng chọn hồ sơ điều trị')
        return
      }
      createTreatment.mutate(
        { treatmentRecordId, discount: parsedDiscount },
        { onSuccess: (invoice) => done(invoice.invoiceId), onError: fail },
      )
      return
    }

    const validLines = lines.filter((line) => line.medicineId && line.quantity > 0)
    if (!patientId) {
      toast.error('Vui lòng chọn bệnh nhân')
      return
    }
    if (!validLines.length || validLines.length !== lines.length) {
      toast.error('Vui lòng chọn thuốc và nhập số lượng hợp lệ')
      return
    }
    if (new Set(validLines.map((line) => line.medicineId)).size !== validLines.length) {
      toast.error('Mỗi loại thuốc chỉ nên xuất hiện một lần')
      return
    }

    createRetail.mutate(
      { patientId, discount: parsedDiscount, items: validLines },
      { onSuccess: (invoice) => done(invoice.invoiceId), onError: fail },
    )
  }

  const updateLine = (index: number, patch: Partial<RetailLine>) =>
    setLines((current) => current.map((line, i) => (i === index ? { ...line, ...patch } : line)))

  return (
    <Modal open onClose={onClose} title="Lập hóa đơn" maxWidth="max-w-2xl">
      <div className="mb-5 grid grid-cols-2 rounded-md bg-muted p-1">
        <button
          type="button"
          onClick={() => setMode('TREATMENT')}
          className={`rounded px-3 py-2 text-sm font-medium transition ${mode === 'TREATMENT' ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Từ hồ sơ điều trị
        </button>
        <button
          type="button"
          onClick={() => setMode('RETAIL')}
          className={`rounded px-3 py-2 text-sm font-medium transition ${mode === 'RETAIL' ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          Bán thuốc lẻ
        </button>
      </div>

      <div className="space-y-4">
        {mode === 'TREATMENT' ? (
          <div>
            <label className="mb-1 block text-sm font-medium">Hồ sơ đã chốt *</label>
            <TreatmentRecordCombobox value={treatmentRecordId} onChange={setTreatmentRecordId} />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Chỉ hiển thị hồ sơ đã chốt và chưa lập hóa đơn.
            </p>
          </div>
        ) : (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium">Bệnh nhân *</label>
              <input
                value={patientSearch}
                onChange={(event) => setPatientSearch(event.target.value)}
                placeholder="Tìm nhanh theo tên hoặc số điện thoại"
                className={`${inputClass} mb-2`}
              />
              <select value={patientId} onChange={(event) => setPatientId(event.target.value)} className={inputClass}>
                <option value="">Chọn bệnh nhân</option>
                {(patients.data?.items ?? []).map((patient) => (
                  <option key={patient.patientId} value={patient.patientId}>
                    {patient.patientCode} · {patient.fullName}{patient.phone ? ` · ${patient.phone}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium">Thuốc bán lẻ *</label>
                <button
                  type="button"
                  onClick={() => setLines((current) => [...current, { medicineId: '', quantity: 1 }])}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs hover:bg-muted"
                >
                  <Plus className="size-3.5" /> Thêm dòng
                </button>
              </div>
              <div className="space-y-2">
                {lines.map((line, index) => {
                  const medicine = medicines.data?.items.find((item) => item.medicineId === line.medicineId)
                  return (
                    <div key={index} className="grid grid-cols-[minmax(0,1fr)_88px_36px] items-center gap-2">
                      <select
                        value={line.medicineId}
                        onChange={(event) => updateLine(index, { medicineId: event.target.value })}
                        className={inputClass}
                      >
                        <option value="">Chọn thuốc</option>
                        {(medicines.data?.items ?? []).map((item) => (
                          <option key={item.medicineId} value={item.medicineId}>
                            {item.code} · {item.name} · {formatMoney(item.sellingPrice)}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={line.quantity}
                        aria-label={`Số lượng dòng ${index + 1}`}
                        onChange={(event) => updateLine(index, { quantity: Number(event.target.value) })}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        title="Xoá dòng"
                        disabled={lines.length === 1}
                        onClick={() => setLines((current) => current.filter((_, i) => i !== index))}
                        className="grid size-9 place-items-center rounded-md border text-muted-foreground hover:bg-muted hover:text-destructive disabled:opacity-40"
                      >
                        <Minus className="size-4" />
                      </button>
                      {medicine && (
                        <span className="col-span-3 -mt-1 text-right text-xs text-muted-foreground">
                          Tạm tính: {formatMoney(medicine.sellingPrice * line.quantity)}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Giảm giá</label>
          <div className="relative">
            <input
              type="number"
              min={0}
              step={1000}
              value={discount}
              onChange={(event) => setDiscount(event.target.value)}
              className={`${inputClass} pr-12`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">VNĐ</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t pt-4">
          <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm hover:bg-muted">
            Huỷ
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={pending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {pending ? 'Đang lập hóa đơn...' : 'Lập hóa đơn'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

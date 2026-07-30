import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Ban, CheckCircle, Eye, Plus, TriangleAlert, Trash2, Upload } from 'lucide-react'
import { formatDate } from '@/lib/formatDate'
import { formatMoney } from '@/lib/formatMoney'
import { getAttachmentUrl } from '../api/treatment.api'
import { useDeleteAttachment } from '../hooks/useDeleteAttachment'
import { useFinalize } from '../hooks/useFinalize'
import { useRecord } from '../hooks/useRecord'
import { useRemoveItem } from '../hooks/useRemoveItem'
import { useRemovePrescription } from '../hooks/useRemovePrescription'
import { useUploadAttachment } from '../hooks/useUploadAttachment'
import { useVoid } from '../hooks/useVoid'
import { AddItemDialog } from '../components/AddItemDialog'
import { AddPrescriptionDialog } from '../components/AddPrescriptionDialog'
import { ATTACHMENT_LABELS, ATTACHMENT_TYPES, TS_BADGE, TS_LABELS, type AttachmentType } from '../types'

export default function TreatmentDetailPage() {
  const { treatmentRecordId = '' } = useParams()
  const navigate = useNavigate()
  const { data: r, isLoading, isError } = useRecord(treatmentRecordId)
  const removeItem = useRemoveItem(treatmentRecordId)
  const removeRx = useRemovePrescription(treatmentRecordId)
  const finalize = useFinalize(treatmentRecordId)
  const voidR = useVoid(treatmentRecordId)
  const upload = useUploadAttachment(treatmentRecordId)
  const delAtt = useDeleteAttachment(treatmentRecordId)

  const [addItemOpen, setAddItemOpen] = useState(false)
  const [addRxOpen, setAddRxOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [type, setType] = useState<AttachmentType>('XRAY')

  if (isLoading) return <div className="p-10 text-center text-sm text-muted-foreground">Đang tải…</div>
  if (isError || !r) return <div className="p-10 text-center text-sm text-destructive">Không tìm thấy hồ sơ.</div>

  const isDraft = r.status === 'DRAFT'
  const itemsTotal = r.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
  const medsTotal = r.prescriptions.reduce((s, p) => s + p.unitPrice * p.quantity, 0)

  const openAttachment = async (id: string) => {
    try {
      const { url } = await getAttachmentUrl(id)
      window.open(url, '_blank')
    } catch {
      toast.error('Không mở được tệp')
    }
  }
  const doFinalize = () => {
    if (!window.confirm('Chốt hồ sơ? Thuốc sẽ bị trừ kho và hồ sơ không sửa được nữa.')) return
    finalize.mutate(undefined, { onSuccess: () => toast.success('Đã chốt hồ sơ'), onError: (e) => toast.error(e.message ?? 'Chốt thất bại (có thể thiếu kho)') })
  }
  const doVoid = () => {
    const reason = window.prompt('Lý do huỷ hồ sơ?')
    if (!reason || reason.trim().length < 2) return
    voidR.mutate(reason.trim(), { onSuccess: () => toast.success('Đã huỷ hồ sơ'), onError: (e) => toast.error(e.message ?? 'Huỷ thất bại') })
  }
  const doUpload = () => {
    if (!file) return toast.error('Chọn tệp')
    upload.mutate({ file, type }, { onSuccess: () => { toast.success('Đã tải lên'); setFile(null) }, onError: (e) => toast.error(e.message ?? 'Tải lên thất bại') })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <button onClick={() => navigate('/admin/treatments')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Quay lại
      </button>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{r.patient.fullName}</h1>
          <p className="text-sm text-muted-foreground">
            {r.patient.patientCode} · BS. {r.dentist.fullName} · {formatDate(r.treatedAt)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${TS_BADGE[r.status]}`}>{TS_LABELS[r.status]}</span>
      </div>

      {r.patient.allergy && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" /> <span><b>Dị ứng:</b> {r.patient.allergy}</span>
        </div>
      )}

      {(r.diagnosis || r.treatmentPlan || r.note) && (
        <div className="rounded-xl border bg-card p-4 text-sm">
          {r.diagnosis && <p><span className="text-muted-foreground">Chẩn đoán: </span>{r.diagnosis}</p>}
          {r.treatmentPlan && <p><span className="text-muted-foreground">Kế hoạch: </span>{r.treatmentPlan}</p>}
          {r.note && <p><span className="text-muted-foreground">Ghi chú: </span>{r.note}</p>}
        </div>
      )}
      <div className="rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="font-semibold">Dịch vụ</span>
          {isDraft && <button onClick={() => setAddItemOpen(true)} className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Plus className="size-3.5" /> Thêm</button>}
        </div>
        <table className="w-full text-sm">
          <tbody>
            {r.items.map((i) => (
              <tr key={i.treatmentItemId} className="border-b last:border-0">
                <td className="px-4 py-2">{i.serviceName} <span className="text-muted-foreground">×{i.quantity}</span></td>
                <td className="px-4 py-2 text-right">{formatMoney(i.unitPrice * i.quantity)}</td>
                {isDraft && <td className="w-10 px-2"><button onClick={() => removeItem.mutate(i.treatmentItemId)} className="text-destructive"><Trash2 className="size-4" /></button></td>}
              </tr>
            ))}
            {r.items.length === 0 && <tr><td className="px-4 py-3 text-muted-foreground" colSpan={3}>Chưa có dịch vụ.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="font-semibold">Đơn thuốc</span>
          {isDraft && <button onClick={() => setAddRxOpen(true)} className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Plus className="size-3.5" /> Kê thuốc</button>}
        </div>
        <table className="w-full text-sm">
          <tbody>
            {r.prescriptions.map((p) => (
              <tr key={p.prescriptionId} className="border-b last:border-0">
                <td className="px-4 py-2">
                  {p.medicineName} <span className="text-muted-foreground">×{p.quantity} · {p.dosage}</span>
                  {p.instruction && <span className="block text-xs text-muted-foreground">{p.instruction}</span>}
                </td>
                <td className="px-4 py-2 text-right">{formatMoney(p.unitPrice * p.quantity)}</td>
                {isDraft && <td className="w-10 px-2"><button onClick={() => removeRx.mutate(p.prescriptionId)} className="text-destructive"><Trash2 className="size-4" /></button></td>}
              </tr>
            ))}
            {r.prescriptions.length === 0 && <tr><td className="px-4 py-3 text-muted-foreground" colSpan={3}>Chưa kê thuốc.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end rounded-xl border bg-card px-4 py-3 text-sm">
        <div className="text-right">
          <div className="text-muted-foreground">Dịch vụ: {formatMoney(itemsTotal)} · Thuốc: {formatMoney(medsTotal)}</div>
          <div className="text-lg font-bold">Tổng: {formatMoney(itemsTotal + medsTotal)}</div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="mb-2 font-semibold">Ảnh / X-quang đính kèm</div>
        <div className="space-y-1">
          {r.attachments.map((a) => (
            <div key={a.attachmentId} className="flex items-center justify-between border-b py-1.5 text-sm last:border-0">
              <span>{ATTACHMENT_LABELS[a.type]} · {a.fileName}</span>
              <div className="flex gap-2">
                <button onClick={() => openAttachment(a.attachmentId)} className="inline-flex items-center gap-1 text-xs text-primary"><Eye className="size-3.5" /> Xem</button>
                <button onClick={() => window.confirm('Xoá tệp?') && delAtt.mutate(a.attachmentId)} className="inline-flex items-center gap-1 text-xs text-destructive"><Trash2 className="size-3.5" /> Xoá</button>
              </div>
            </div>
          ))}
          {r.attachments.length === 0 && <p className="text-sm text-muted-foreground">Chưa có tệp.</p>}
        </div>
        {r.status !== 'VOIDED' && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select value={type} onChange={(e) => setType(e.target.value as AttachmentType)} className="rounded-md border bg-background px-2 py-1.5 text-sm">
              {Object.values(ATTACHMENT_TYPES).map((t) => <option key={t} value={t}>{ATTACHMENT_LABELS[t]}</option>)}
            </select>
            <input type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
            <button onClick={doUpload} disabled={upload.isPending} className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-60"><Upload className="size-3.5" /> Tải lên</button>
          </div>
        )}
      </div>
      {isDraft && (
        <div className="flex justify-end gap-2">
          <button onClick={doVoid} className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-4 py-2 text-sm text-destructive hover:bg-destructive/10"><Ban className="size-4" /> Huỷ hồ sơ</button>
          <button onClick={doFinalize} disabled={finalize.isPending} className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"><CheckCircle className="size-4" /> Chốt hồ sơ</button>
        </div>
      )}

      <AddItemDialog recordId={treatmentRecordId} open={addItemOpen} onClose={() => setAddItemOpen(false)} />
      <AddPrescriptionDialog recordId={treatmentRecordId} open={addRxOpen} onClose={() => setAddRxOpen(false)} />
    </div>
  )
}

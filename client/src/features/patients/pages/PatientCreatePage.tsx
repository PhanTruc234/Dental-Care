import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import { PatientForm } from '../components/PatientForm'
import { formToPayload } from '../schemas/patient.schema'
import { useCreatePatient } from '../hooks/useCreatePatient'
import { GENDER_LABELS, type CreatePatientPayload, type PatientCandidate } from '../types'

export default function PatientCreatePage() {
  const navigate = useNavigate()
  const create = useCreatePatient()
  const [dupe, setDupe] = useState<{ payload: CreatePatientPayload; candidates: PatientCandidate[] } | null>(null)

  const submit = (payload: CreatePatientPayload) => {
    create.mutate(payload, {
      onSuccess: () => {
        toast.success('Đã thêm bệnh nhân')
        navigate('/admin/patients')
      },
      onError: (err) => {
        if (err.details?.reason === 'DUPLICATE_PHONE') {
          setDupe({ payload, candidates: err.details.candidates ?? [] })
        } else {
          toast.error(err.message ?? 'Thêm bệnh nhân thất bại')
        }
      },
    })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <button
        onClick={() => navigate('/admin/patients')}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Quay lại danh sách
      </button>
      <h1 className="text-2xl font-bold">Thêm bệnh nhân</h1>

      <div className="rounded-xl border bg-card p-6">
        <PatientForm
          submitting={create.isPending}
          submitLabel="Thêm bệnh nhân"
          onSubmit={(v) => submit(formToPayload(v))}
          onCancel={() => navigate('/admin/patients')}
        />
      </div>

      {dupe && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl">
            <div className="flex items-center gap-2 text-amber-600">
              <TriangleAlert className="size-5" />
              <h2 className="font-semibold">Trùng số điện thoại</h2>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Đã có bệnh nhân dùng số điện thoại này. Kiểm tra lại, hoặc xác nhận nếu chắc chắn là người khác:
            </p>
            <ul className="mt-3 space-y-2">
              {dupe.candidates.map((c) => (
                <li key={c.patientId} className="rounded-md border px-3 py-2 text-sm">
                  <span className="font-medium">{c.fullName}</span>{' '}
                  <span className="text-muted-foreground">
                    · {c.patientCode} · {GENDER_LABELS[c.gender]} · {c.phone ?? '—'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDupe(null)}
                className="rounded-lg border px-4 py-2 text-sm transition hover:bg-muted"
              >
                Huỷ
              </button>
              <button
                onClick={() => {
                  const payload = { ...dupe.payload, confirmDuplicate: true }
                  setDupe(null)
                  submit(payload)
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Vẫn tạo mới
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

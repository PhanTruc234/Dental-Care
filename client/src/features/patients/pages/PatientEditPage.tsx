import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { PatientForm } from '../components/PatientForm'
import { formToPayload, type PatientFormValues } from '../schemas/patient.schema'
import { usePatient } from '../hooks/usePatient'
import { useUpdatePatient } from '../hooks/useUpdatePatient'

export default function PatientEditPage() {
  const { patientId = '' } = useParams()
  const navigate = useNavigate()
  const { data: patient, isLoading, isError } = usePatient(patientId)
  const update = useUpdatePatient(patientId)

  if (isLoading) return <div className="p-10 text-center text-sm text-muted-foreground">Đang tải…</div>
  if (isError || !patient)
    return <div className="p-10 text-center text-sm text-destructive">Không tìm thấy bệnh nhân.</div>

  const defaults: Partial<PatientFormValues> = {
    fullName: patient.fullName,
    phone: patient.phone ?? '',
    citizenId: patient.citizenId ?? '',
    gender: patient.gender,
    dob: patient.dob ? patient.dob.slice(0, 10) : '',
    address: patient.address ?? '',
    allergy: patient.allergy ?? '',
    note: patient.note ?? '',
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <button
        onClick={() => navigate(`/admin/patients/${patientId}`)}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Quay lại
      </button>
      <h1 className="text-2xl font-bold">
        Sửa bệnh nhân <span className="text-primary">{patient.patientCode}</span>
      </h1>

      <div className="rounded-xl border bg-card p-6">
        <PatientForm
          defaultValues={defaults}
          submitting={update.isPending}
          submitLabel="Lưu thay đổi"
          onSubmit={(v) =>
            update.mutate(formToPayload(v), {
              onSuccess: () => {
                toast.success('Đã cập nhật bệnh nhân')
                navigate(`/admin/patients/${patientId}`)
              },
              onError: (err) => toast.error(err.message ?? 'Cập nhật thất bại'),
            })
          }
          onCancel={() => navigate(`/admin/patients/${patientId}`)}
        />
      </div>
    </div>
  )
}

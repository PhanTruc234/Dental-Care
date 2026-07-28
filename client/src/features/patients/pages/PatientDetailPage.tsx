import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import { formatDate } from '@/lib/formatDate'
import { useAuthStore } from '@/features/auth'
import { ROLES } from '@/shared/constants/roles'
import { usePatient } from '../hooks/usePatient'
import { useDeletePatient } from '../hooks/useDeletePatient'
import { GENDER_LABELS } from '../types'

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b py-2.5 last:border-0 sm:flex-row sm:items-center">
      <span className="w-40 shrink-0 text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}

export default function PatientDetailPage() {
  const { patientId = '' } = useParams()
  const navigate = useNavigate()
  const role = useAuthStore((s) => s.user?.role)
  const { data: p, isLoading, isError } = usePatient(patientId)
  const del = useDeletePatient()

  const canEdit = role === ROLES.ADMIN || role === ROLES.RECEPTIONIST || role === ROLES.DENTIST
  const canDelete = role === ROLES.ADMIN

  if (isLoading) return <div className="p-10 text-center text-sm text-muted-foreground">Đang tải…</div>
  if (isError || !p)
    return <div className="p-10 text-center text-sm text-destructive">Không tìm thấy bệnh nhân.</div>

  const onDelete = () => {
    if (!window.confirm(`Xoá bệnh nhân ${p.patientCode}? (hồ sơ được ẩn, không xoá cứng)`)) return
    del.mutate(p.patientId, {
      onSuccess: () => {
        toast.success('Đã xoá bệnh nhân')
        navigate('/admin/patients')
      },
      onError: (err) => toast.error(err.message ?? 'Xoá thất bại'),
    })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <button
        onClick={() => navigate('/admin/patients')}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Quay lại danh sách
      </button>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{p.fullName}</h1>
          <p className="text-sm text-muted-foreground">
            {p.patientCode} · {GENDER_LABELS[p.gender]}
            {p.hasAccount && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">Có tài khoản</span>}
          </p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <button
              onClick={() => navigate(`/admin/patients/${p.patientId}/edit`)}
              className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm transition hover:bg-muted"
            >
              <Pencil className="size-4" /> Sửa
            </button>
          )}
          {canDelete && (
            <button
              onClick={onDelete}
              disabled={del.isPending}
              className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
            >
              <Trash2 className="size-4" /> Xoá
            </button>
          )}
        </div>
      </div>

      {p.allergy && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            <b>Dị ứng:</b> {p.allergy}
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Tổng lịch hẹn', value: p.totalAppointments },
          { label: 'Số lần vắng hẹn', value: p.noShowCount },
          { label: 'Ngày tạo', value: formatDate(p.createdAt) },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4">
            <div className="text-sm text-muted-foreground">{s.label}</div>
            <div className="mt-1 text-xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card px-5 py-2">
        <Row label="Số điện thoại" value={p.phone ?? '—'} />
        <Row label="CCCD" value={p.citizenId ?? '—'} />
        <Row label="Ngày sinh" value={p.dob ? formatDate(p.dob) : '—'} />
        <Row label="Giới tính" value={GENDER_LABELS[p.gender]} />
        <Row label="Địa chỉ" value={p.address ?? '—'} />
        <Row label="Ghi chú" value={p.note ?? '—'} />
      </div>
    </div>
  )
}

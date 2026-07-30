import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useAppointments, type AppointmentItem } from '@/features/appointments'
import { STATUS_BADGE, STATUS_LABELS } from '@/features/appointments/types'
import { usePatients } from '@/features/patients'
import { useStaffList } from '@/features/staff'
import { useCreateRecord } from '../hooks/useCreateRecord'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function CreateRecordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const create = useCreateRecord()
  const { data: staff } = useStaffList({ role: 'DENTIST' })
  const [patientSearch, setPatientSearch] = useState('')
  const search = useDebounce(patientSearch.trim(), 400)
  const { data: patients } = usePatients({ search: search || undefined, limit: 8 })
  const [patient, setPatient] = useState<{ id: string; label: string } | null>(null)
  const [dentistId, setDentistId] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const autoSelectedPatientId = useRef<string | null>(null)

  const appointments = useAppointments({
    page: 1,
    limit: 50,
    patientId: patient?.id,
    from: dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
    to: dayjs().format('YYYY-MM-DD'),
  }, !!patient)
  const eligibleAppointments = useMemo(
    () => (appointments.data?.items ?? [])
      .filter((appointment) =>
        appointment.patient.patientId === patient?.id
        && !appointment.hasTreatmentRecord
        && appointment.status !== 'CANCELLED'
        && dayjs(appointment.scheduledAt).valueOf() <= Date.now())
      .sort((a, b) => dayjs(b.scheduledAt).valueOf() - dayjs(a.scheduledAt).valueOf())
      .slice(0, 5),
    [appointments.data?.items, patient?.id],
  )

  useEffect(() => {
    if (open) {
      setPatientSearch('')
      setPatient(null)
      setDentistId('')
      setAppointmentId('')
      setDiagnosis('')
      autoSelectedPatientId.current = null
    }
  }, [open])

  useEffect(() => {
    setAppointmentId('')
    autoSelectedPatientId.current = null
  }, [patient?.id])

  useEffect(() => {
    if (!patient || appointments.isFetching || autoSelectedPatientId.current === patient.id) return
    const closest = eligibleAppointments[0]
    if (closest) {
      setAppointmentId(closest.appointmentId)
      setDentistId(closest.dentist.staffId)
    }
    autoSelectedPatientId.current = patient.id
  }, [appointments.isFetching, eligibleAppointments, patient])

  const chooseAppointment = (appointment: AppointmentItem) => {
    setAppointmentId(appointment.appointmentId)
    setDentistId(appointment.dentist.staffId)
  }

  const submit = () => {
    if (!patient) return toast.error('Chọn bệnh nhân')
    if (appointments.isFetching) return toast.error('Vui lòng chờ hệ thống kiểm tra lịch hẹn')
    create.mutate(
      {
        patientId: patient.id,
        dentistId: dentistId || undefined,
        appointmentId: appointmentId || undefined,
        diagnosis: diagnosis || undefined,
      },
      {
        onSuccess: (rec) => {
          toast.success(appointmentId ? 'Đã tạo hồ sơ và hoàn tất lịch hẹn' : 'Đã tạo hồ sơ điều trị')
          onClose()
          navigate(`/admin/treatments/${rec.treatmentRecordId}`)
        },
        onError: (e) => toast.error(e.message ?? 'Tạo hồ sơ thất bại'),
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Tạo hồ sơ điều trị">
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">Bệnh nhân *</label>
          {patient ? (
            <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
              <span>{patient.label}</span>
              <button onClick={() => setPatient(null)} className="text-xs text-primary">Đổi</button>
            </div>
          ) : (
            <div className="relative">
              <input value={patientSearch} onChange={(e) => setPatientSearch(e.target.value)} placeholder="Tìm theo tên / SĐT" className={inputCls} />
              {search && (patients?.items ?? []).length > 0 && (
                <div className="absolute z-10 mt-1 max-h-52 w-full overflow-auto rounded-md border bg-popover shadow-lg">
                  {(patients?.items ?? []).map((p) => (
                    <button key={p.patientId} onClick={() => setPatient({ id: p.patientId, label: `${p.fullName} (${p.patientCode})` })} className="block w-full px-3 py-2 text-left text-sm hover:bg-muted">
                      {p.fullName} <span className="text-muted-foreground">· {p.patientCode} · {p.phone ?? '—'}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {patient && (
          <div>
            <label className="text-sm font-medium">Lịch hẹn liên quan</label>
            {appointments.isLoading || appointments.isFetching ? (
              <p className="mt-1.5 text-xs text-muted-foreground">Đang tìm lịch hẹn gần đây...</p>
            ) : eligibleAppointments.length > 0 ? (
              <div className="mt-1.5 space-y-1.5">
                {eligibleAppointments.map((appointment) => {
                  const selected = appointmentId === appointment.appointmentId
                  return (
                    <button
                      key={appointment.appointmentId}
                      type="button"
                      onClick={() => chooseAppointment(appointment)}
                      className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left transition ${selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted'}`}
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">
                          {dayjs(appointment.scheduledAt).format('HH:mm, DD/MM/YYYY')} · BS. {appointment.dentist.fullName}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {appointment.service?.name ?? 'Khám tổng quát'}
                        </span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[appointment.status]}`}>
                        {STATUS_LABELS[appointment.status]}
                      </span>
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => setAppointmentId('')}
                  className={`w-full rounded-md border px-3 py-2 text-left text-xs transition ${!appointmentId ? 'border-primary bg-primary/5 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                >
                  Không liên kết lịch hẹn, tạo hồ sơ khám vãng lai
                </button>
                {appointmentId && (
                  <p className="text-xs text-primary">
                    Khi tạo hồ sơ, lịch hẹn này sẽ tự chuyển sang Hoàn thành kể cả đang ở trạng thái Không đến.
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Không tìm thấy lịch hẹn phù hợp trong 30 ngày gần đây. Hồ sơ sẽ được tạo như ca khám vãng lai.
              </p>
            )}
          </div>
        )}
        <div>
          <label className="text-sm font-medium">Bác sĩ điều trị</label>
          <select value={dentistId} onChange={(e) => setDentistId(e.target.value)} className={`${inputCls} bg-background`}>
            <option value="">— Bác sĩ đang đăng nhập —</option>
            {(staff?.items ?? []).map((s) => <option key={s.staffId} value={s.staffId}>{s.fullName}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Chẩn đoán</label>
          <textarea rows={2} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className={inputCls} placeholder="VD: Sâu răng số 6" />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button onClick={submit} disabled={create.isPending || (!!patient && appointments.isFetching)} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {create.isPending ? 'Đang tạo…' : appointments.isFetching && patient ? 'Đang kiểm tra lịch…' : 'Tạo hồ sơ'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

import { useState } from 'react'
import dayjs from 'dayjs'
import { toast } from 'sonner'
import { CalendarClock } from 'lucide-react'
import { Modal } from '@/shared/components/Modal'
import { useAvailableSlots } from '../hooks/useAvailableSlots'
import { useCancelAppointment } from '../hooks/useCancelAppointment'
import { useCheckInAppointment } from '../hooks/useCheckInAppointment'
import { useCompleteAppointment } from '../hooks/useCompleteAppointment'
import { useConfirmAppointment } from '../hooks/useConfirmAppointment'
import { useNoShowAppointment } from '../hooks/useNoShowAppointment'
import { useRescheduleAppointment } from '../hooks/useRescheduleAppointment'
import { STATUS_BADGE, STATUS_LABELS, type AppointmentItem, type ApptError } from '../types'


const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2 py-1 text-sm">
      <span className="w-28 shrink-0 text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

export function AppointmentDialog({ appointment: a, canManage, onClose, }: {
  appointment: AppointmentItem | null
  canManage: boolean
  onClose: () => void
}) {
  // const { data } = useAppointment(a?.appointmentId ?? "")
  const confirm = useConfirmAppointment()
  const checkIn = useCheckInAppointment()
  const complete = useCompleteAppointment()
  const noShow = useNoShowAppointment()
  const cancel = useCancelAppointment()
  const reschedule = useRescheduleAppointment()
  const [mode, setMode] = useState<'view' | 'cancel' | 'reschedule'>('view')
  const [reason, setReason] = useState('')
  const [rsDate, setRsDate] = useState('')
  const slots = useAvailableSlots(a?.dentist.staffId ?? '', rsDate, a?.duration ?? 30)
  const canCheckIn = !dayjs().isBefore(dayjs(a?.scheduledAt).subtract(60, 'minute'))
  const close = () => {
    setMode('view')
    setReason('')
    setRsDate('')
    onClose()
  }

  if (!a) {
    return (
      <Modal open={false} onClose={close} title="">
        {null}
      </Modal>
    )
  }

  const s = a.status
  const done = (msg: string) => () => {
    toast.success(msg)
    close()
  }
  const fail = (e: ApptError) => toast.error(e.message ?? 'Thao tác thất bại')
  const canReschedule =
    s === 'PENDING' ||
    (s === 'CONFIRMED' && !canCheckIn)

  const canCancel =
    s === 'PENDING' ||
    (s === 'CONFIRMED' && !canCheckIn)
  return (

    <Modal open={!!a} onClose={close} title="Chi tiết lịch hẹn" maxWidth="max-w-lg">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">{a.patient.fullName}</div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[s]}`}>{STATUS_LABELS[s]}</span>
        </div>

        <div className="rounded-lg border px-4 py-2">
          <Row label="Mã BN" value={a.patient.patientCode} />
          <Row label="SĐT" value={a.patient.phone ?? '—'} />
          <Row label="Bác sĩ" value={a.dentist.fullName} />
          <Row label="Dịch vụ" value={a.service?.name ?? 'Khám tổng quát'} />
          <Row
            label="Thời gian"
            value={`${dayjs(a.scheduledAt).format('HH:mm')}–${dayjs(a.endAt).format('HH:mm')} · ${dayjs(a.scheduledAt).format('DD/MM/YYYY')} (${a.duration}′)`}
          />
          {a.booker?.name && <Row label="Người đặt" value={`${a.booker.name} · ${a.booker.phone ?? ''}`} />}
          {a.note && <Row label="Ghi chú" value={a.note} />}
          {a.cancelReason && <Row label="Lý do huỷ" value={a.cancelReason} />}
        </div>
        {mode === 'cancel' && (
          <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <label className="text-sm font-medium">Lý do huỷ *</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls} placeholder="VD: Bệnh nhân báo bận" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setMode('view')} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
                Quay lại
              </button>
              <button
                disabled={cancel.isPending}
                onClick={() => {
                  if (reason.trim().length < 2) return toast.error('Nhập lý do huỷ')
                  cancel.mutate({ id: a.appointmentId, cancelReason: reason.trim() }, { onSuccess: done('Đã huỷ lịch hẹn'), onError: fail })
                }}
                className="rounded-lg bg-destructive px-3 py-1.5 text-sm font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-60"
              >
                Xác nhận huỷ
              </button>
            </div>
          </div>
        )}
        {mode === 'reschedule' && (
          <div className="space-y-2 rounded-lg border p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CalendarClock className="size-4" /> Đổi sang khung giờ khác ({a.dentist.fullName})
            </div>
            <input type="date" min={dayjs().format('YYYY-MM-DD')} value={rsDate} onChange={(e) => setRsDate(e.target.value)} className={inputCls} />
            {rsDate && (
              <div className="flex flex-wrap gap-2">
                {slots.isLoading && <span className="text-xs text-muted-foreground">Đang tải khung giờ…</span>}
                {!slots.isLoading && (slots.data ?? []).length === 0 && (
                  <span className="text-xs text-muted-foreground">Không có khung giờ trống.</span>
                )}
                {(slots.data ?? []).map((sl) => (
                  <button
                    key={`${sl.scheduleId}-${sl.start}`}
                    disabled={reschedule.isPending}
                    onClick={() =>
                      reschedule.mutate(
                        { id: a.appointmentId, scheduleId: sl.scheduleId, scheduledAt: sl.start },
                        { onSuccess: done('Đã đổi lịch hẹn'), onError: fail },
                      )
                    }
                    className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-60"
                  >
                    {dayjs(sl.start).format('HH:mm')}
                  </button>
                ))}
              </div>
            )}
            <div className="flex justify-end">
              <button onClick={() => setMode('view')} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
                Quay lại
              </button>
            </div>
          </div>
        )}
        {mode === 'view' && canManage && (
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            {s === 'PENDING' && (
              <button onClick={() => confirm.mutate(a.appointmentId, { onSuccess: done('Đã xác nhận'), onError: fail })} disabled={confirm.isPending} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                Xác nhận
              </button>
            )}
            {s === 'CONFIRMED' && canCheckIn && (
              <button onClick={() => checkIn.mutate(a.appointmentId, { onSuccess: done('Đã nhận khách'), onError: fail })} disabled={checkIn.isPending} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                Nhận khách
              </button>
            )}
            {s === 'CHECKED_IN' && (
              <button onClick={() => complete.mutate(a.appointmentId, { onSuccess: done('Đã hoàn thành'), onError: fail })} disabled={complete.isPending} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                Hoàn thành
              </button>
            )}
            {(s === 'PENDING' || s === 'CONFIRMED') && canCheckIn && (
              <>
                <button onClick={() => noShow.mutate(a.appointmentId, { onSuccess: done('Đã đánh dấu không đến'), onError: fail })} disabled={noShow.isPending} className="rounded-lg border px-3 py-2 text-sm hover:bg-muted disabled:opacity-60">
                  Không đến
                </button>
              </>
            )}
            {canReschedule && <button onClick={() => setMode('reschedule')} className="rounded-lg border px-3 py-2 text-sm hover:bg-muted">
              Đổi lịch
            </button>
            }
            {canCancel && (
              <button onClick={() => setMode('cancel')} className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive hover:bg-destructive/10">
                Huỷ
              </button>
            )}
            {(s === 'COMPLETED' || s === 'CANCELLED' || s === 'NO_SHOW') && (
              <span className="text-sm text-muted-foreground">Lịch hẹn đã kết thúc.</span>
            )}
          </div>
        )}
        {mode === 'view' && !canManage && (
          <p className="pt-1 text-right text-sm text-muted-foreground">Chế độ chỉ xem.</p>
        )}
      </div>
    </Modal>
  )
}

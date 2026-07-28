import { useState } from 'react'
import dayjs from 'dayjs'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import luxon3Plugin from '@fullcalendar/luxon3'
import viLocale from '@fullcalendar/core/locales/vi'
import type { DatesSetArg, EventClickArg, EventInput } from '@fullcalendar/core'
import { useAuthStore } from '@/features/auth'
import { useStaffList } from '@/features/staff'
import { ROLES } from '@/shared/constants/roles'
import { ymd } from '@/shared/lib/week'
import { useAppointments } from '../hooks/useAppointments'
import { AppointmentDialog } from '../components/AppointmentDialog'
import {
  APPOINTMENT_STATUSES,
  STATUS_COLORS,
  STATUS_LABELS,
  type AppointmentItem,
  type AppointmentStatus,
} from '../types'

export default function AppointmentsPage() {
  const role = useAuthStore((state) => state.user?.role)
  const isDentist = role === ROLES.DENTIST
  const canManage = role === ROLES.ADMIN || role === ROLES.RECEPTIONIST
  const [range, setRange] = useState<{ from: string; to: string }>({ from: '', to: '' })
  const [dentistId, setDentistId] = useState('')
  const [status, setStatus] = useState<AppointmentStatus | ''>('')
  const [selected, setSelected] = useState<AppointmentItem | null>(null)

  const { data: staffData } = useStaffList({ role: 'DENTIST' }, !isDentist)
  const dentists = (staffData?.items ?? []).map((s) => ({ staffId: s.staffId, fullName: s.fullName }))

  const { data } = useAppointments({
    from: range.from,
    to: range.to,
    limit: 100,
    dentistId: dentistId || undefined,
    status: status || undefined,
  })

  const events: EventInput[] = (data?.items ?? []).map((a) => ({
    id: a.appointmentId,
    title: `${a.patient.fullName} · ${a.dentist.fullName}`,
    start: a.scheduledAt,
    end: a.endAt,
    backgroundColor: STATUS_COLORS[a.status],
    borderColor: STATUS_COLORS[a.status],
    extendedProps: { appt: a },
  }))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Lịch hẹn</h1>
          <p className="text-sm text-muted-foreground">
            {isDentist
              ? 'Các lịch hẹn được phân công cho bạn'
              : 'Theo dõi và xử lý lịch hẹn — nhấp vào một lịch để thao tác'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isDentist && (
            <select value={dentistId} onChange={(e) => setDentistId(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
              <option value="">Tất cả bác sĩ</option>
              {dentists.map((d) => (
                <option key={d.staffId} value={d.staffId}>
                  {d.fullName}
                </option>
              ))}
            </select>
          )}
          <select value={status} onChange={(e) => setStatus(e.target.value as AppointmentStatus | '')} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
            <option value="">Tất cả trạng thái</option>
            {Object.values(APPOINTMENT_STATUSES).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {Object.values(APPOINTMENT_STATUSES).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded" style={{ background: STATUS_COLORS[s] }} /> {STATUS_LABELS[s]}
          </span>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-3 [&_.fc]:text-sm [&_.fc-toolbar-title]:text-lg">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, luxon3Plugin]}
          initialView="timeGridWeek"
          locale={viLocale}
          timeZone="Asia/Ho_Chi_Minh"
          headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
          buttonText={{ today: 'Hôm nay', month: 'Tháng', week: 'Tuần', day: 'Ngày' }}
          slotMinTime="07:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          height="auto"
          firstDay={1}
          nowIndicator
          events={events}
          eventClick={(arg: EventClickArg) => setSelected(arg.event.extendedProps.appt as AppointmentItem)}
          datesSet={(arg: DatesSetArg) => setRange({ from: ymd(dayjs(arg.start)), to: ymd(dayjs(arg.end).subtract(1, 'day')) })}
        />
      </div>

      <AppointmentDialog
        appointment={selected}
        canManage={canManage}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}

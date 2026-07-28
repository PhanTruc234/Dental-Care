import { useState } from 'react'
import dayjs from 'dayjs'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import luxon3Plugin from '@fullcalendar/luxon3'
import viLocale from '@fullcalendar/core/locales/vi'
import type { DateClickArg } from '@fullcalendar/interaction'
import type { DatesSetArg, EventClickArg, EventInput } from '@fullcalendar/core'
import { Copy, Layers, Plus } from 'lucide-react'
import { useAuthStore } from '@/features/auth'
import { ROLES } from '@/shared/constants/roles'
import { useStaffList } from '@/features/staff'
import { ymd } from '@/shared/lib/week'
import { useSchedules } from '../hooks/useSchedules'
import { CreateShiftDialog } from '../components/CreateShiftDialog'
import { EditShiftDialog } from '../components/EditShiftDialog'
import { BulkScheduleDialog } from '../components/BulkScheduleDialog'
import { CopyWeekDialog } from '../components/CopyWeekDialog'
import { SHIFT_LABELS, type ScheduleItem } from '../types'

const WORKING_COLOR = '#0d9488'
const OFF_COLOR = '#ef4444'

export default function SchedulesPage() {
  const role = useAuthStore((s) => s.user?.role)
  const canManage = role === ROLES.ADMIN || role === ROLES.RECEPTIONIST
  const isDentist = role === ROLES.DENTIST

  const [range, setRange] = useState<{ from: string; to: string }>({ from: '', to: '' })
  const [staffFilter, setStaffFilter] = useState('')

  const { data: staffData } = useStaffList({}, !isDentist)
  const staffOptions = (staffData?.items ?? []).map((s) => ({ staffId: s.staffId, fullName: s.fullName }))

  const { data: schedules } = useSchedules({
    from: range.from,
    to: range.to,
    staffId: staffFilter || undefined,
  })

  const events: EventInput[] = (schedules ?? []).map((s) => ({
    id: s.scheduleId,
    title: `${s.staffName} · ${SHIFT_LABELS[s.shift]}`,
    start: s.startTime,
    end: s.endTime,
    backgroundColor: s.isWorking ? WORKING_COLOR : OFF_COLOR,
    borderColor: s.isWorking ? WORKING_COLOR : OFF_COLOR,
    extendedProps: { schedule: s },
  }))

  const [createOpen, setCreateOpen] = useState(false)
  const [prefill, setPrefill] = useState<{ staffId?: string; workDate?: string }>()
  const [editItem, setEditItem] = useState<ScheduleItem | null>(null)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [copyOpen, setCopyOpen] = useState(false)

  const onDatesSet = (arg: DatesSetArg) => {
    setRange({ from: ymd(dayjs(arg.start)), to: ymd(dayjs(arg.end).subtract(1, 'day')) })
  }
  const onEventClick = (arg: EventClickArg) => {
    if (!canManage) return
    const schedule = arg.event.extendedProps.schedule as ScheduleItem
    setEditItem(schedule)
  }
  const onDateClick = (arg: DateClickArg) => {
    if (!canManage) return
    setPrefill({ workDate: arg.dateStr.slice(0, 10) })
    setCreateOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Lịch làm việc</h1>
          <p className="text-sm text-muted-foreground">
            {isDentist
              ? 'Ca làm việc được phân công cho bạn'
              : 'Ca làm việc của nhân sự — nhấp ngày để thêm, nhấp ca để sửa'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isDentist && (
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Tất cả nhân sự</option>
              {staffOptions.map((s) => (
                <option key={s.staffId} value={s.staffId}>
                  {s.fullName}
                </option>
              ))}
            </select>
          )}
          {canManage && (
            <>
              <button onClick={() => setBulkOpen(true)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted cursor-pointer">
                <Layers className="size-4" /> Xếp loạt
              </button>
              <button onClick={() => setCopyOpen(true)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted cursor-pointer">
                <Copy className="size-4" /> Sao chép
              </button>
              <button
                onClick={() => {
                  setPrefill(undefined)
                  setCreateOpen(true)
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 cursor-pointer"
              >
                <Plus className="size-4" /> Thêm ca
              </button>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded" style={{ background: WORKING_COLOR }} /> Lịch làm
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded" style={{ background: OFF_COLOR }} /> Nghỉ / báo bận
        </span>
      </div>
      <div className="rounded-xl border bg-card p-3 [&_.fc]:text-sm [&_.fc-toolbar-title]:text-lg">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, luxon3Plugin]}
          initialView="dayGridMonth"
          locale={viLocale}
          timeZone="Asia/Ho_Chi_Minh"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          buttonText={{ today: 'Hôm nay', month: 'Tháng', week: 'Tuần', day: 'Ngày' }}
          slotMinTime="07:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          height="auto"
          firstDay={1}
          nowIndicator
          events={events}
          eventClick={onEventClick}
          dateClick={onDateClick}
          datesSet={onDatesSet}
        />
      </div>
      <CreateShiftDialog open={createOpen} onClose={() => setCreateOpen(false)} staffOptions={staffOptions} prefill={prefill} />
      <EditShiftDialog schedule={editItem} onClose={() => setEditItem(null)} />
      <BulkScheduleDialog open={bulkOpen} onClose={() => setBulkOpen(false)} staffOptions={staffOptions} defaultFrom={range.from} defaultTo={range.to} />
      <CopyWeekDialog
        open={copyOpen}
        onClose={() => setCopyOpen(false)}
        staffOptions={staffOptions}
        defaultSourceFrom={range.from}
        defaultSourceTo={range.to}
        defaultTargetFrom={ymd(dayjs(range.from || undefined).add(7, 'day'))}
      />
    </div>
  )
}

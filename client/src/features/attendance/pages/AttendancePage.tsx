import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LogIn,
  LogOut,
  ScanQrCode,
} from 'lucide-react'
import { formatDate, formatDateTime } from '@/lib/formatDate'
import { useAuthStore } from '@/features/auth'
import { useStaffList } from '@/features/staff'
import { ROLES } from '@/shared/constants/roles'
import { AttendanceQrPanel } from '../components/AttendanceQrPanel'
import { AttendanceScannerDialog } from '../components/AttendanceScannerDialog'
import { useAttendanceList } from '../hooks/useAttendanceList'
import { useMyAttendance } from '../hooks/useMyAttendance'
import { useMyTodayAttendance } from '../hooks/useMyTodayAttendance'
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_BADGES,
  ATTENDANCE_STATUS_LABELS,
  SHIFT_LABELS,
  type AttendanceItem,
  type AttendanceStatus,
} from '../types'

const LIMIT = 10
const inputClass = 'rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

function AttendanceTable({
  items,
  showStaff,
  loading,
}: {
  items: AttendanceItem[]
  showStaff?: boolean
  loading: boolean
}) {
  const colSpan = showStaff ? 7 : 6
  return (
    <div className="overflow-x-auto border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
            {showStaff && <th className="px-4 py-3 font-medium">Nhân viên</th>}
            <th className="px-4 py-3 font-medium">Ngày / ca</th>
            <th className="px-4 py-3 font-medium">Check-in</th>
            <th className="px-4 py-3 font-medium">Check-out</th>
            <th className="px-4 py-3 font-medium">Đi trễ</th>
            <th className="px-4 py-3 font-medium">Trạng thái</th>
            <th className="px-4 py-3 font-medium">Giờ ca</th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td colSpan={colSpan} className="p-8 text-center text-muted-foreground">Đang tải...</td>
            </tr>
          )}
          {!loading && items.map((item) => (
            <tr key={item.attendanceId} className="border-b last:border-0">
              {showStaff && (
                <td className="px-4 py-3">
                  <div className="font-medium">{item.staffName}</div>
                  <div className="text-xs text-muted-foreground">{item.employeeCode}</div>
                </td>
              )}
              <td className="whitespace-nowrap px-4 py-3">
                <div>{formatDate(item.workDate)}</div>
                <div className="text-xs text-muted-foreground">{SHIFT_LABELS[item.shift]}</div>
              </td>
              <td className="whitespace-nowrap px-4 py-3">{item.checkIn ? formatDateTime(item.checkIn) : '—'}</td>
              <td className="whitespace-nowrap px-4 py-3">{item.checkOut ? formatDateTime(item.checkOut) : '—'}</td>
              <td className="px-4 py-3">{item.lateMinutes > 0 ? `${item.lateMinutes} phút` : '—'}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGES[item.status]}`}>
                  {ATTENDANCE_STATUS_LABELS[item.status]}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {dayjs(item.startTime).format('HH:mm')}–{dayjs(item.endTime).format('HH:mm')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!loading && items.length === 0 && (
        <div className="p-8 text-center text-sm text-muted-foreground">Chưa có dữ liệu chấm công.</div>
      )}
    </div>
  )
}

export default function AttendancePage() {
  const role = useAuthStore((state) => state.user?.role)
  const isAdmin = role === ROLES.ADMIN
  const [scannerOpen, setScannerOpen] = useState(false)
  const [minePage, setMinePage] = useState(1)
  const [adminPage, setAdminPage] = useState(1)
  const [staffId, setStaffId] = useState('')
  const [status, setStatus] = useState<AttendanceStatus | ''>('')
  const [from, setFrom] = useState(dayjs().startOf('month').format('YYYY-MM-DD'))
  const [to, setTo] = useState(dayjs().format('YYYY-MM-DD'))

  const today = useMyTodayAttendance()
  const mineParams = useMemo(() => ({
    page: minePage,
    limit: LIMIT,
    from: dayjs().subtract(60, 'day').format('YYYY-MM-DD'),
    to: dayjs().format('YYYY-MM-DD'),
  }), [minePage])
  const mine = useMyAttendance(mineParams)
  const adminParams = useMemo(() => ({
    page: adminPage,
    limit: LIMIT,
    from,
    to,
    staffId: staffId || undefined,
    status: status || undefined,
  }), [adminPage, from, staffId, status, to])
  const attendance = useAttendanceList(adminParams, isAdmin)
  const staff = useStaffList({ status: 'ACTIVE' }, isAdmin)

  const changeFilters = (update: () => void) => {
    update()
    setAdminPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Chấm công</h1>
          <p className="text-sm text-muted-foreground">Theo dõi giờ vào, giờ ra theo ca làm việc</p>
        </div>
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <ScanQrCode className="size-4" /> Quét QR
        </button>
      </div>

      <section>
        <h2 className="mb-3 font-semibold">Ca làm hôm nay</h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(today.data ?? []).map((shift) => (
            <div key={shift.scheduleId} className="border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{SHIFT_LABELS[shift.shift]}</div>
                  <div className="mt-0.5 text-sm text-muted-foreground">
                    {dayjs(shift.startTime).format('HH:mm')}–{dayjs(shift.endTime).format('HH:mm')}
                  </div>
                </div>
                {shift.attendance ? (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ATTENDANCE_STATUS_BADGES[shift.attendance.status]}`}>
                    {ATTENDANCE_STATUS_LABELS[shift.attendance.status]}
                  </span>
                ) : (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Chưa check-in</span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                <div>
                  <div className="flex items-center gap-1.5 text-muted-foreground"><LogIn className="size-3.5" /> Vào</div>
                  <div className="mt-1 font-medium">
                    {shift.attendance?.checkIn ? dayjs(shift.attendance.checkIn).format('HH:mm:ss') : '—'}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-muted-foreground"><LogOut className="size-3.5" /> Ra</div>
                  <div className="mt-1 font-medium">
                    {shift.attendance?.checkOut ? dayjs(shift.attendance.checkOut).format('HH:mm:ss') : '—'}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {!today.isLoading && (today.data ?? []).length === 0 && (
            <div className="border border-dashed p-6 text-sm text-muted-foreground">
              Hôm nay chưa được xếp ca làm việc.
            </div>
          )}
        </div>
      </section>

      {isAdmin && (
        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <AttendanceQrPanel />
          <section>
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle2 className="size-4 text-primary" />
              <h2 className="font-semibold">Quản lý chấm công</h2>
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              <input
                type="date"
                value={from}
                onChange={(event) => changeFilters(() => setFrom(event.target.value))}
                className={inputClass}
                aria-label="Từ ngày"
              />
              <input
                type="date"
                value={to}
                onChange={(event) => changeFilters(() => setTo(event.target.value))}
                className={inputClass}
                aria-label="Đến ngày"
              />
              <select
                value={staffId}
                onChange={(event) => changeFilters(() => setStaffId(event.target.value))}
                className={inputClass}
              >
                <option value="">Tất cả nhân viên</option>
                {(staff.data?.items ?? []).map((item) => (
                  <option key={item.staffId} value={item.staffId}>
                    {item.employeeCode} · {item.fullName}
                  </option>
                ))}
              </select>
              <select
                value={status}
                onChange={(event) => changeFilters(() => setStatus(event.target.value as AttendanceStatus | ''))}
                className={inputClass}
              >
                <option value="">Tất cả trạng thái</option>
                {Object.values(ATTENDANCE_STATUSES).map((value) => (
                  <option key={value} value={value}>{ATTENDANCE_STATUS_LABELS[value]}</option>
                ))}
              </select>
            </div>
            <AttendanceTable items={attendance.data?.items ?? []} loading={attendance.isLoading} showStaff />
            {(attendance.data?.meta.totalPages ?? 1) > 1 && (
              <div className="mt-3 flex items-center justify-end gap-2 text-sm">
                <button
                  type="button"
                  title="Trang trước"
                  disabled={adminPage <= 1}
                  onClick={() => setAdminPage((page) => page - 1)}
                  className="grid size-8 place-items-center rounded-md border disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <span className="text-muted-foreground">
                  {adminPage}/{attendance.data?.meta.totalPages ?? 1}
                </span>
                <button
                  type="button"
                  title="Trang sau"
                  disabled={adminPage >= (attendance.data?.meta.totalPages ?? 1)}
                  onClick={() => setAdminPage((page) => page + 1)}
                  className="grid size-8 place-items-center rounded-md border disabled:opacity-40"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Clock3 className="size-4 text-primary" />
          <h2 className="font-semibold">Lịch sử của tôi</h2>
        </div>
        <AttendanceTable items={mine.data?.items ?? []} loading={mine.isLoading} />
        {(mine.data?.meta.totalPages ?? 1) > 1 && (
          <div className="mt-3 flex items-center justify-end gap-2 text-sm">
            <button
              type="button"
              title="Trang trước"
              disabled={minePage <= 1}
              onClick={() => setMinePage((page) => page - 1)}
              className="grid size-8 place-items-center rounded-md border disabled:opacity-40"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="text-muted-foreground">{minePage}/{mine.data?.meta.totalPages ?? 1}</span>
            <button
              type="button"
              title="Trang sau"
              disabled={minePage >= (mine.data?.meta.totalPages ?? 1)}
              onClick={() => setMinePage((page) => page + 1)}
              className="grid size-8 place-items-center rounded-md border disabled:opacity-40"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </section>

      <AttendanceScannerDialog open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  )
}

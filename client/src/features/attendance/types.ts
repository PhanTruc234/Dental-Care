export const ATTENDANCE_STATUSES = {
  PRESENT: 'PRESENT',
  LATE: 'LATE',
  ABSENT: 'ABSENT',
} as const

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[keyof typeof ATTENDANCE_STATUSES]
export type AttendanceAction = 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_CHECKED_IN'
export type Shift = 'MORNING' | 'AFTERNOON' | 'EVENING'

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: 'Đúng giờ',
  LATE: 'Đi trễ',
  ABSENT: 'Vắng',
}

export const ATTENDANCE_STATUS_BADGES: Record<AttendanceStatus, string> = {
  PRESENT: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  LATE: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  ABSENT: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
}

export const SHIFT_LABELS: Record<Shift, string> = {
  MORNING: 'Ca sáng',
  AFTERNOON: 'Ca chiều',
  EVENING: 'Ca tối',
}

export type AttendanceItem = {
  attendanceId: string
  staffId: string
  staffName: string
  employeeCode: string
  scheduleId: string
  workDate: string
  shift: Shift
  startTime: string
  endTime: string
  checkIn: string | null
  checkOut: string | null
  lateMinutes: number
  status: AttendanceStatus
  note: string | null
}

export type TodayAttendanceShift = {
  scheduleId: string
  workDate: string
  shift: Shift
  startTime: string
  endTime: string
  attendance: AttendanceItem | null
}

export type AttendanceQrToken = {
  token: string
  expiresAt: string
  expiresInSeconds: number
}

export type CheckAttendanceResult = {
  action: AttendanceAction
  attendance: AttendanceItem
  message?: string
}

export type AttendanceListParams = {
  page?: number
  limit?: number
  staffId?: string
  status?: AttendanceStatus
  from: string
  to: string
}

export type MyAttendanceParams = Pick<AttendanceListParams, 'page' | 'limit' | 'from' | 'to'>
export type AttendanceError = { message?: string }

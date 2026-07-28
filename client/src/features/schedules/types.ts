export const SHIFTS = {
  MORNING: 'MORNING',
  AFTERNOON: 'AFTERNOON',
  EVENING: 'EVENING',
} as const
export type Shift = (typeof SHIFTS)[keyof typeof SHIFTS]

export const SHIFT_LABELS: Record<Shift, string> = {
  MORNING: 'Sáng',
  AFTERNOON: 'Chiều',
  EVENING: 'Tối',
}
export const SHIFT_ORDER: Shift[] = [SHIFTS.MORNING, SHIFTS.AFTERNOON, SHIFTS.EVENING]

export const SHIFT_HOURS: Record<Shift, string> = {
  MORNING: '08:00–12:00',
  AFTERNOON: '13:30–17:30',
  EVENING: '18:00–21:00',
}

// Cách nhập lịch: theo ca cố định hoặc theo khoảng giờ tự chọn
export const SCHEDULE_MODES = { SHIFT: 'SHIFT', CUSTOM: 'CUSTOM' } as const
export type ScheduleMode = (typeof SCHEDULE_MODES)[keyof typeof SCHEDULE_MODES]

export type ScheduleItem = {
  scheduleId: string
  staffId: string
  staffName: string
  workDate: string
  shift: Shift
  startTime: string
  endTime: string
  isWorking: boolean
  note: string | null
}

export type ListSchedulesParams = {
  from: string
  to: string
  staffId?: string
  shift?: Shift
  isWorking?: boolean
}

export type CreateSchedulePayload = {
  staffId: string
  workDate: string
  shift: Shift
  mode?: ScheduleMode
  startTime?: string
  endTime?: string
  isWorking?: boolean
  note?: string
}

export type BulkSchedulePayload = {
  staffId: string
  dates: string[]
  shifts: Shift[]
  note?: string
}

export type UpdateSchedulePayload = {
  isWorking?: boolean
  note?: string | null
}

export type CopySchedulePayload = {
  sourceFrom: string
  sourceTo: string
  targetFrom: string
  staffId?: string
}

export type BulkResult = { requested: number; created: number; skipped: number }
export type CopyResult = { sourceCount: number; created: number; skipped: number }

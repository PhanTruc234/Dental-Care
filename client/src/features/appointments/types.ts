export const APPOINTMENT_STATUSES = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
} as const
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[keyof typeof APPOINTMENT_STATUSES]

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đã đến',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã huỷ',
  NO_SHOW: 'Không đến',
}

// Màu event trên lịch (hex)
export const STATUS_COLORS: Record<AppointmentStatus, string> = {
  PENDING: '#f59e0b',
  CONFIRMED: '#0d9488',
  CHECKED_IN: '#3b82f6',
  COMPLETED: '#16a34a',
  CANCELLED: '#9ca3af',
  NO_SHOW: '#ef4444',
}

// Badge (tailwind) cho panel chi tiết
export const STATUS_BADGE: Record<AppointmentStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-600',
  CONFIRMED: 'bg-teal-50 text-teal-600',
  CHECKED_IN: 'bg-blue-50 text-blue-600',
  COMPLETED: 'bg-green-50 text-green-600',
  CANCELLED: 'bg-muted text-muted-foreground',
  NO_SHOW: 'bg-red-50 text-red-500',
}

export type AppointmentItem = {
  appointmentId: string
  status: AppointmentStatus
  scheduleId: string
  scheduledAt: string
  duration: number
  endAt: string
  patient: { patientId: string; patientCode: string; fullName: string; phone: string | null }
  dentist: { staffId: string; fullName: string }
  service: { serviceId: string; name: string } | null
  hasTreatmentRecord: boolean
  booker: { name: string | null; phone: string | null; email: string | null; relationship: string | null } | null
  note: string | null
  cancelReason: string | null
  checkedInAt: string | null
  completedAt: string | null
  cancelledAt: string | null
  createdAt: string
}

export type ListAppointmentsParams = {
  page?: number
  limit?: number
  dentistId?: string
  patientId?: string
  status?: AppointmentStatus
  from?: string
  to?: string
}

export type SlotItem = { scheduleId: string; shift: string; start: string; end: string }

export type ApptError = { message?: string }

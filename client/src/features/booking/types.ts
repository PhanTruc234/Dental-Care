export type BookableDentist = {
  staffId: string
  fullName: string
  specialties: { specialtyId: string; name: string }[]
}

export type Slot = {
  scheduleId: string
  shift: string
  start: string // ISO
  end: string // ISO
}

// SELF = tự đặt. Các quan hệ dưới đây là khi đặt hộ.
export const RELATIONSHIPS = {
  FATHER: 'FATHER',
  MOTHER: 'MOTHER',
  SPOUSE: 'SPOUSE',
  CHILD: 'CHILD',
  RELATIVE: 'RELATIVE',
  OTHER: 'OTHER',
} as const
export type Relationship = (typeof RELATIONSHIPS)[keyof typeof RELATIONSHIPS]
export const RELATIONSHIP_LABELS: Record<Relationship, string> = {
  FATHER: 'Bố',
  MOTHER: 'Mẹ',
  SPOUSE: 'Vợ / Chồng',
  CHILD: 'Con',
  RELATIVE: 'Người thân',
  OTHER: 'Khác',
}

export type Gender = 'MALE' | 'FEMALE' | 'OTHER'

export type GuestBookingPayload = {
  patientName: string
  patientPhone?: string
  patientEmail?: string
  dob: string
  gender: Gender
  bookerName?: string
  bookerPhone?: string
  bookerEmail?: string
  relationship: 'SELF' | Relationship
  scheduleId: string
  scheduledAt: string
  note?: string
}

export type BookingResult = {
  appointmentId: string
  status: string
  scheduledAt: string
  endAt: string
  duration: number
  dentist: { staffId: string; fullName: string }
  note: string | null
  createdAt: string
}

export const GENDERS = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER',
  UNKNOWN: 'UNKNOWN',
} as const
export type Gender = (typeof GENDERS)[keyof typeof GENDERS]

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
  UNKNOWN: '—',
}

export type PatientListItem = {
  patientId: string
  patientCode: string
  fullName: string
  phone: string | null
  dob: string | null
  gender: Gender
  citizenId: string | null
  hasAccount: boolean
  createdAt: string
  deletedAt: string | null
}

export type PatientCandidate = {
  patientId: string
  patientCode: string
  fullName: string
  phone: string | null
  dob: string | null
  gender: Gender
}

export type PatientDetail = {
  patientId: string
  patientCode: string
  fullName: string
  phone: string | null
  dob: string | null
  gender: Gender
  citizenId: string | null
  address: string | null
  allergy: string | null
  note: string | null
  hasAccount: boolean
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  noShowCount: number
  totalAppointments: number
}

export type CreatePatientPayload = {
  fullName: string
  phone?: string
  citizenId?: string
  gender?: Gender
  dob?: string
  address?: string
  allergy?: string
  note?: string
  confirmDuplicate?: boolean
}
export type UpdatePatientPayload = Omit<CreatePatientPayload, 'confirmDuplicate'>

export type ListPatientsParams = {
  page?: number
  limit?: number
  search?: string
  gender?: Gender
  includeDeleted?: boolean
}
export type ApiError = {
  message?: string
  details?: { reason?: string; candidates?: PatientCandidate[] }
}

import type { Role } from '@/shared/constants/roles'

export type AuthUser = { id: string; email: string; role: Role; name?: string }

export type LoginPayload = { email: string; password: string }
export type RegisterPayload = { fullName: string; email: string; password: string; phone?: string }

export type LoginResult = { accessToken: string; user: AuthUser }

export type PatientProfile = { patientId: string; fullName: string; patientCode: string; phone: string | null }
export type StaffProfile = { staffId: string; fullName: string; employeeCode: string }
export type Me = {
  id: string
  email: string
  role: Role
  profile: PatientProfile | StaffProfile | null
}
export type RegisteredUser = { id: string; fullName: string; email: string; role: string; emailVerified: boolean }

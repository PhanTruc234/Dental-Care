import type { Role } from '@/shared/constants/roles'

export const STAFF_STATUSES = { ACTIVE: 'ACTIVE', INACTIVE: 'INACTIVE', ON_LEAVE: 'ON_LEAVE' } as const
export type StaffStatus = (typeof STAFF_STATUSES)[keyof typeof STAFF_STATUSES]
export const STAFF_STATUS_LABELS: Record<StaffStatus, string> = {
  ACTIVE: 'Đang làm',
  INACTIVE: 'Ngưng',
  ON_LEAVE: 'Nghỉ phép',
}

export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN'

export type Specialty = { specialtyId: string; name: string }
export type StaffDetail = {
  staffId: string;
  userId: string;
  employeeCode: string;
  fullName: string;
  email: string;
  role: Role;
  status: StaffStatus;
  phone: string | null;
  isActive: boolean;

  specialties: {
    specialtyId: string;
    name: string;
  }[];

  gender: Gender;
  citizenId: string | null;
  dob: string | null;
  address: string | null;
  hireDate: string | null;
  terminatedAt: string | null;
  createdAt: string;
};
export type StaffListItem = {
  staffId: string
  userId: string
  employeeCode: string
  fullName: string
  email: string
  role: Role
  status: StaffStatus
  phone: string | null
  isActive: boolean
  specialties: Specialty[]
}

export type ListStaffParams = {
  page?: number
  limit?: number
  role?: Role
  status?: StaffStatus
  search?: string
}
export type CreateStaffPayload = {
  email: string
  password: string
  role: Role
  fullName: string
  gender: Gender
  phone?: string
  citizenId?: string
  dob?: string
  address?: string
  hireDate?: string
  specialtyIds?: string[]
}
// PATCH /staff — chỉ hồ sơ + trạng thái. KHÔNG có email/password/role.
export type UpdateStaffPayload = {
  fullName?: string
  gender?: Gender
  status?: StaffStatus
  phone?: string | null
  citizenId?: string | null
  dob?: string | null
  address?: string | null
  hireDate?: string | null
  terminatedAt?: string | null
  specialtyIds?: string[]
}
export type StaffCandidate = {
  staffId: string
  userId: string
  employeeCode: string
  email: string
  password: string
  fullName: string
  phone?: string
  citizenId?: string
  dob?: string
  address?: string
  gender: Gender
}

export type StaffError = { message?: string }
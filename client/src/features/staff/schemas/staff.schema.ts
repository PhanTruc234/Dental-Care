import { z } from 'zod'
import type { CreateStaffPayload, UpdateStaffPayload } from '../types'

// Luật mật khẩu mạnh (khớp tempPassword của backend) — chỉ áp dụng khi TẠO mới
const passwordRules: [RegExp, string][] = [
  [/.{8,}/, 'Tối thiểu 8 ký tự'],
  [/[a-z]/, 'Cần chữ thường'],
  [/[A-Z]/, 'Cần chữ hoa'],
  [/\d/, 'Cần chữ số'],
  [/[!@#$%^&*(),.?":{}|<>]/, 'Cần ký tự đặc biệt'],
]

export const staffFormSchema = z
  .object({
    isEdit: z.boolean(),
    fullName: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
    email: z.string().email('Email không hợp lệ'),
    password: z.string().optional().or(z.literal('')),
    role: z.enum(['DENTIST', 'RECEPTIONIST', 'ASSISTANT', 'ADMIN']),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'UNKNOWN']),
    status: z.enum(['ACTIVE', 'INACTIVE', 'ON_LEAVE']),
    phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ').optional().or(z.literal('')),
    citizenId: z.string().regex(/^\d{12}$/, 'CCCD phải 12 chữ số').optional().or(z.literal('')),
    dob: z.string().optional().or(z.literal('')),
    address: z.string().max(300).optional().or(z.literal('')),
    hireDate: z.string().optional().or(z.literal('')),
  })
  .superRefine((d, ctx) => {
    if (!d.isEdit) {
      const p = d.password ?? ''
      for (const [re, msg] of passwordRules) {
        if (!re.test(p)) {
          ctx.addIssue({ code: 'custom', path: ['password'], message: msg })
          break
        }
      }
    }
  })

export type StaffFormValues = z.infer<typeof staffFormSchema>
export const createValuesToPayload = (v: StaffFormValues): CreateStaffPayload => ({
  email: v.email,
  password: v.password || '',
  role: v.role,
  fullName: v.fullName,
  gender: v.gender,
  phone: v.phone || undefined,
  citizenId: v.citizenId || undefined,
  dob: v.dob || undefined,
  address: v.address || undefined,
  hireDate: v.hireDate || undefined,
})

// SỬA -> chỉ hồ sơ + trạng thái (không email/password/role)
export const updateValuesToPayload = (v: StaffFormValues): UpdateStaffPayload => ({
  fullName: v.fullName,
  gender: v.gender,
  status: v.status,
  phone: v.phone || undefined,
  citizenId: v.citizenId || undefined,
  dob: v.dob || undefined,
  address: v.address || undefined,
  hireDate: v.hireDate || undefined,
})

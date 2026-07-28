import { z } from 'zod'
import type { UpdatePatientPayload } from '../types'

export const patientFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
  phone: z.string().trim().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ').optional().or(z.literal('')),
  citizenId: z.string().trim().regex(/^\d{12}$/, 'CCCD phải 12 chữ số').optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'UNKNOWN']).optional().or(z.literal('')),
  dob: z.string().optional().or(z.literal('')),
  address: z.string().trim().max(300).optional().or(z.literal('')),
  allergy: z.string().trim().max(1000).optional().or(z.literal('')),
  note: z.string().trim().max(1000).optional().or(z.literal('')),
})

export type PatientFormValues = z.infer<typeof patientFormSchema>

export const formToPayload = (v: PatientFormValues): UpdatePatientPayload => ({
  fullName: v.fullName,
  phone: v.phone || undefined,
  citizenId: v.citizenId || undefined,
  gender: v.gender || undefined,
  dob: v.dob || undefined,
  address: v.address || undefined,
  allergy: v.allergy || undefined,
  note: v.note || undefined,
})

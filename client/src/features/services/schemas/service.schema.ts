import { z } from 'zod'
import type { ServicePayload } from '../types'

export const serviceFormSchema = z.object({
  serviceCategoryId: z.string().uuid('Vui lòng chọn danh mục'),
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
  description: z.string().max(1000).optional().or(z.literal('')),
  price: z.number().min(0, 'Giá không âm').max(9_999_999_999),
  duration: z.number().int('Số nguyên').positive('Thời lượng > 0').max(600),
  commissionPct: z.number().min(0, '≥ 0').max(100, '≤ 100'),
})
export type ServiceFormValues = z.infer<typeof serviceFormSchema>

export const serviceToPayload = (v: ServiceFormValues): ServicePayload => ({
  serviceCategoryId: v.serviceCategoryId,
  name: v.name,
  description: v.description || undefined,
  price: v.price,
  duration: v.duration,
  commissionRate: v.commissionPct / 100,
})

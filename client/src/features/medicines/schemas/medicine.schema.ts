import { z } from 'zod'
import type { MedicinePayload } from '../types'

export const medicineFormSchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
  unit: z.enum(['TABLET', 'CAPSULE', 'BOTTLE', 'TUBE', 'BOX', 'PACK']),
  sellingPrice: z.number().min(0, 'Giá không âm').max(9_999_999_999),
  minStock: z.number().int('Số nguyên').min(0, '≥ 0'),
  manufacturerId: z.string().uuid().optional().or(z.literal('')),
})
export type MedicineFormValues = z.infer<typeof medicineFormSchema>

export const medicineToPayload = (v: MedicineFormValues): MedicinePayload => ({
  name: v.name,
  unit: v.unit,
  sellingPrice: v.sellingPrice,
  minStock: v.minStock,
  manufacturerId: v.manufacturerId || undefined,
})

import { z } from 'zod'

export const importSchema = z.object({
  medicineId: z.string().uuid('Chọn thuốc'),
  lotNumber: z.string().trim().min(1, 'Nhập số lô').max(50),
  expiryDate: z.string().min(1, 'Chọn hạn dùng'),
  quantity: z.number().int('Số nguyên').positive('Số lượng > 0'),
  costPrice: z.number().min(0, 'Giá vốn ≥ 0'),
  reason: z.string().max(300).optional().or(z.literal('')),
})
export type ImportValues = z.infer<typeof importSchema>

export const exportSchema = z.object({
  medicineId: z.string().uuid('Chọn thuốc'),
  quantity: z.number().int('Số nguyên').positive('Số lượng > 0'),
  reason: z.string().max(300).optional().or(z.literal('')),
})
export type ExportValues = z.infer<typeof exportSchema>

export const adjustSchema = z.object({
  newQuantity: z.number().int('Số nguyên').min(0, '≥ 0'),
  reason: z.string().trim().min(2, 'Cần lý do').max(300),
})
export type AdjustValues = z.infer<typeof adjustSchema>

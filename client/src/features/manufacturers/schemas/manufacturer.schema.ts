import { z } from 'zod'

export const manufacturerSchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
  country: z.string().trim().max(100).optional().or(z.literal('')),
})

export type ManufacturerValues = z.infer<typeof manufacturerSchema>

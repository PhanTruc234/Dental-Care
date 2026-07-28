import { z } from 'zod'

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(100),
  description: z.string().max(500).optional().or(z.literal('')),
})
export type CategoryValues = z.infer<typeof categorySchema>

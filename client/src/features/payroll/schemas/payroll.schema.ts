import { z } from "zod"
export const schema = z.object({
    type: z.enum(['BONUS', 'PENALTY', 'ALLOWANCE']),
    amount: z.number().positive('Phải lớn hơn 0'),
    note: z.string().max(300).optional(),
})
export type Values = z.infer<typeof schema>

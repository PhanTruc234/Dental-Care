import { z } from 'zod'
export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
    email: z.string().email('Email không hợp lệ'),
    phone: z
      .string()
      .regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ')
      .optional()
      .or(z.literal('')),
    password: z
      .string()
      .min(8, 'Tối thiểu 8 ký tự')
      .regex(/[a-z]/, 'Cần chữ thường')
      .regex(/[A-Z]/, 'Cần chữ hoa')
      .regex(/\d/, 'Cần chữ số')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Cần ký tự đặc biệt'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp',
  })

export type RegisterValues = z.infer<typeof registerSchema>

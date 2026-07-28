import { z } from 'zod'

const hhmm = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Giờ dạng HH:mm')
const shiftEnum = z.enum(['MORNING', 'AFTERNOON', 'EVENING'])
export const createScheduleSchema = z
  .object({
    staffId: z.string().uuid('Vui lòng chọn nhân sự'),
    workDate: z.string().min(1, 'Vui lòng chọn ngày'),
    shift: shiftEnum,
    mode: z.enum(['SHIFT', 'CUSTOM']),
    startTime: hhmm.optional().or(z.literal('')),
    endTime: hhmm.optional().or(z.literal('')),
    note: z.string().max(300).optional().or(z.literal('')),
  })
  .superRefine((d, ctx) => {
    if (d.mode === 'CUSTOM') {
      if (!d.startTime) ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Nhập giờ bắt đầu' })
      if (!d.endTime) ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'Nhập giờ kết thúc' })
      if (d.startTime && d.endTime && d.startTime >= d.endTime) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'Giờ kết thúc phải sau giờ bắt đầu' })
      }
    }
  })
export const bulkScheduleSchema = z
  .object({
    staffId: z.string().uuid('Vui lòng chọn nhân sự'),
    from: z.string().min(1, 'Chọn ngày bắt đầu'),
    to: z.string().min(1, 'Chọn ngày kết thúc'),
    shifts: z.array(shiftEnum).min(1, 'Chọn ít nhất 1 ca'),
    note: z.string().max(300).optional().or(z.literal('')),
  })
  .refine((d) => d.from <= d.to, { path: ['to'], message: 'Ngày kết thúc phải sau ngày bắt đầu' })

export const copyScheduleSchema = z
  .object({
    sourceFrom: z.string().min(1, 'Chọn ngày'),
    sourceTo: z.string().min(1, 'Chọn ngày'),
    targetFrom: z.string().min(1, 'Chọn ngày'),
    staffId: z.string().optional().or(z.literal('')),
  })
  .refine((d) => d.sourceFrom <= d.sourceTo, { path: ['sourceTo'], message: 'Nguồn: ngày đến phải sau ngày từ' })
export type BulkScheduleValues = z.infer<typeof bulkScheduleSchema>
export type CreateScheduleValues = z.infer<typeof createScheduleSchema>
export type CopyScheduleValues = z.infer<typeof copyScheduleSchema>

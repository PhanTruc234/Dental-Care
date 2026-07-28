import { z } from 'zod'
import type { GuestBookingPayload, Relationship } from '../types'

const phone = z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ')
const email = z.string().email('Email không hợp lệ')

export const bookingSchema = z
  .object({
    isForOther: z.boolean(), // tick "đặt hộ"
    dentistId: z.string().uuid('Vui lòng chọn bác sĩ'),
    date: z.string().min(1, 'Chọn ngày khám'),
    scheduleId: z.string().min(1, 'Chọn khung giờ'),
    scheduledAt: z.string().min(1, 'Chọn khung giờ'),
    patientName: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(200),
    dob: z.string().min(1, 'Chọn ngày sinh'),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
    patientPhone: phone.optional().or(z.literal('')),
    patientEmail: email.optional().or(z.literal('')),
    relationship: z.enum(['FATHER', 'MOTHER', 'SPOUSE', 'CHILD', 'RELATIVE', 'OTHER']).optional().or(z.literal('')),
    bookerName: z.string().trim().max(200).optional().or(z.literal('')),
    bookerPhone: phone.optional().or(z.literal('')),
    bookerEmail: email.optional().or(z.literal('')),
    note: z.string().max(500).optional().or(z.literal('')),
  })
  .superRefine((d, ctx) => {
    const scheduledAt = Date.parse(d.scheduledAt)
    if (d.scheduledAt && !Number.isNaN(scheduledAt) && scheduledAt <= Date.now()) {
      ctx.addIssue({
        code: 'custom',
        path: ['scheduleId'],
        message: 'Khung giờ này đã qua, vui lòng chọn giờ khác',
      })
    }

    if (d.isForOther) {

      if (!d.relationship) ctx.addIssue({ code: 'custom', path: ['relationship'], message: 'Chọn quan hệ với bệnh nhân' })
      if (!d.bookerName) ctx.addIssue({ code: 'custom', path: ['bookerName'], message: 'Nhập tên người đặt' })
      if (!d.bookerPhone) ctx.addIssue({ code: 'custom', path: ['bookerPhone'], message: 'Nhập SĐT người đặt' })
      if (!d.bookerEmail) ctx.addIssue({ code: 'custom', path: ['bookerEmail'], message: 'Nhập email người đặt' })
    } else {
      if (!d.patientPhone) ctx.addIssue({ code: 'custom', path: ['patientPhone'], message: 'Nhập số điện thoại' })
      if (!d.patientEmail) ctx.addIssue({ code: 'custom', path: ['patientEmail'], message: 'Nhập email' })
    }
  })

export type BookingValues = z.infer<typeof bookingSchema>

export const bookingToPayload = (v: BookingValues): GuestBookingPayload => ({
  patientName: v.patientName,
  dob: v.dob,
  gender: v.gender,
  patientPhone: v.patientPhone || undefined,
  patientEmail: v.patientEmail || undefined,
  relationship: v.isForOther ? (v.relationship as Relationship) : 'SELF',
  bookerName: v.isForOther ? v.bookerName || undefined : undefined,
  bookerPhone: v.isForOther ? v.bookerPhone || undefined : undefined,
  bookerEmail: v.isForOther ? v.bookerEmail || undefined : undefined,
  scheduleId: v.scheduleId,
  scheduledAt: v.scheduledAt,
  note: v.note || undefined,
})

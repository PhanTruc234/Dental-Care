import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { toast } from 'sonner'
import { Check, Loader2 } from 'lucide-react'
import { bookingSchema, bookingToPayload, type BookingValues } from '../schemas/booking.schema'
import { useCreateBooking } from '../hooks/useCreateBooking'
import { useDentists } from '../hooks/useDentists'
import { useSlots } from '../hooks/useSlots'
import { RELATIONSHIPS, RELATIONSHIP_LABELS, type BookingResult } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function BookingForm() {
  const dentistsQuery = useDentists()
  const create = useCreateBooking()
  const [booked, setBooked] = useState<BookingResult | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const today = dayjs(now).format('YYYY-MM-DD')

  const { register, handleSubmit, watch, setValue, reset, formState: { errors }, } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      isForOther: false,
      gender: 'MALE',
      dentistId: '',
      date: '',
      scheduleId: '',
      scheduledAt: '',
      patientName: '',
      dob: '',
      patientPhone: '',
      patientEmail: '',
      relationship: '',
      bookerName: '',
      bookerPhone: '',
      bookerEmail: '',
      note: '',
    },
  })

  const isForOther = watch('isForOther')
  const dentistId = watch('dentistId')
  const date = watch('date')
  const scheduleId = watch('scheduleId')
  const scheduledAt = watch('scheduledAt')

  const slotsQuery = useSlots(dentistId, date)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    setValue('scheduleId', '')
    setValue('scheduledAt', '')
  }, [dentistId, date, setValue])

  useEffect(() => {
    if (scheduledAt && dayjs(scheduledAt).valueOf() <= now) {
      setValue('scheduleId', '')
      setValue('scheduledAt', '')
    }
  }, [now, scheduledAt, setValue])

  const onSubmit = (v: BookingValues) => {
    create.mutate(bookingToPayload(v), {
      onSuccess: (res) => {
        setBooked(res)
        reset()
      },
      onError: (e) => toast.error(e.message ?? 'Đặt lịch thất bại, vui lòng thử khung giờ khác'),
    })
  }

  if (booked) {
    return (
      <div className="rounded-lg border bg-card p-5 text-center sm:p-8">
        <span className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
          <Check className="size-7" />
        </span>
        <h3 className="text-lg font-semibold">Đặt lịch thành công!</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Bác sĩ <b className="text-foreground">{booked.dentist.fullName}</b> — lúc{' '}
          <b className="text-foreground">{dayjs(booked.scheduledAt).format('HH:mm, DD/MM/YYYY')}</b>.
          <br />
          Yêu cầu đang chờ phòng khám xác nhận. Hãy kiểm tra email để nhận trạng thái lịch hẹn và thông báo nhắc lịch.
        </p>
        <button
          onClick={() => setBooked(null)}
          className="mt-5 rounded-lg border px-5 py-2 text-sm font-medium transition hover:bg-muted"
        >
          Đặt lịch khác
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-lg border bg-card p-4 sm:p-6">
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" {...register('isForOther')} className="size-4" />
        Đặt hộ người khác (đặt cho con, người thân…)
      </label>

      {isForOther && (
        <div className="grid gap-4 rounded-md border bg-muted/30 p-3 sm:grid-cols-2 sm:p-4">
          <div className="sm:col-span-2 text-sm font-semibold">Thông tin người đặt</div>
          <div>
            <label className="text-sm font-medium">Quan hệ với bệnh nhân *</label>
            <select {...register('relationship')} className={`${inputCls} bg-background`}>
              <option value="">— Chọn —</option>
              {Object.values(RELATIONSHIPS).map((r) => (
                <option key={r} value={r}>
                  {RELATIONSHIP_LABELS[r]}
                </option>
              ))}
            </select>
            {errors.relationship && <p className="text-xs text-destructive">{errors.relationship.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Tên người đặt *</label>
            <input {...register('bookerName')} className={inputCls} />
            {errors.bookerName && <p className="text-xs text-destructive">{errors.bookerName.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">SĐT người đặt *</label>
            <input {...register('bookerPhone')} placeholder="0912345678" className={inputCls} />
            {errors.bookerPhone && <p className="text-xs text-destructive">{errors.bookerPhone.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Email người đặt *</label>
            <input {...register('bookerEmail')} placeholder="ban@gmail.com" className={inputCls} />
            {errors.bookerEmail && <p className="text-xs text-destructive">{errors.bookerEmail.message}</p>}
          </div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 text-sm font-semibold">Thông tin bệnh nhân</div>
        <div>
          <label className="text-sm font-medium">Họ và tên *</label>
          <input {...register('patientName')} placeholder="Nguyễn Văn A" className={inputCls} />
          {errors.patientName && <p className="text-xs text-destructive">{errors.patientName.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Ngày sinh *</label>
          <input type="date" max={today} {...register('dob')} className={inputCls} />
          {errors.dob && <p className="text-xs text-destructive">{errors.dob.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Giới tính *</label>
          <select {...register('gender')} className={`${inputCls} bg-background`}>
            <option value="MALE">Nam</option>
            <option value="FEMALE">Nữ</option>
            <option value="OTHER">Khác</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Số điện thoại {isForOther ? '' : '*'}</label>
          <input {...register('patientPhone')} placeholder="0912345678" className={inputCls} />
          {errors.patientPhone && <p className="text-xs text-destructive">{errors.patientPhone.message}</p>}
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Email {isForOther ? '' : '*'}</label>
          <input {...register('patientEmail')} placeholder="benhnhan@gmail.com" className={inputCls} />
          {errors.patientEmail && <p className="text-xs text-destructive">{errors.patientEmail.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 text-sm font-semibold">Chọn lịch khám</div>
        <div>
          <label className="text-sm font-medium">Bác sĩ *</label>
          <select {...register('dentistId')} className={`${inputCls} bg-background`}>
            <option value="">— Chọn bác sĩ —</option>
            {(dentistsQuery.data ?? []).map((d) => (
              <option key={d.staffId} value={d.staffId}>
                {d.fullName}
                {d.specialties[0] ? ` — ${d.specialties[0].name}` : ''}
              </option>
            ))}
          </select>
          {errors.dentistId && <p className="text-xs text-destructive">{errors.dentistId.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Ngày khám *</label>
          <input type="date" min={today} {...register('date')} className={inputCls} />
          {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Khung giờ *</label>
          {!dentistId || !date ? (
            <p className="mt-1 text-xs text-muted-foreground">Chọn bác sĩ và ngày để xem khung giờ trống.</p>
          ) : slotsQuery.isLoading ? (
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin" /> Đang tải khung giờ…
            </p>
          ) : (slotsQuery.data ?? []).length === 0 ? (
            <p className="mt-1 text-xs text-muted-foreground">Bác sĩ không có khung giờ trống ngày này.</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {(slotsQuery.data ?? []).map((s) => {
                const isPast = dayjs(s.start).valueOf() <= now
                const selected = scheduleId === s.scheduleId && scheduledAt === s.start
                return (
                  <button
                    type="button"
                    key={`${s.scheduleId}-${s.start}`}
                    disabled={isPast}
                    aria-disabled={isPast}
                    title={isPast ? 'Khung giờ này đã qua' : `Chọn lúc ${dayjs(s.start).format('HH:mm')}`}
                    onClick={() => {
                      if (isPast) return
                      setValue('scheduleId', s.scheduleId, { shouldValidate: true })
                      setValue('scheduledAt', s.start, { shouldValidate: true })
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition ${isPast
                      ? 'cursor-not-allowed bg-muted/60 text-muted-foreground opacity-45'
                      : selected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                      }`}
                  >
                    {dayjs(s.start).format('HH:mm')}
                  </button>
                )
              })}
            </div>
          )}
          {errors.scheduleId && <p className="mt-1 text-xs text-destructive">{errors.scheduleId.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="text-sm font-medium">Ghi chú / triệu chứng</label>
          <textarea rows={2} {...register('note')} className={inputCls} placeholder="Mô tả triệu chứng (nếu có)" />
        </div>
      </div>

      <button
        type="submit"
        disabled={create.isPending}
        className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {create.isPending ? 'Đang đặt lịch…' : 'Đặt lịch ngay'}
      </button>
      <p className="text-center text-xs text-muted-foreground">
        Bằng việc đặt lịch, bạn đồng ý với chính sách bảo mật thông tin của chúng tôi.
      </p>
    </form>
  )
}

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useCreateSchedule } from '../hooks/useScheduleMutations'
import { createScheduleSchema, type CreateScheduleValues } from '../schemas/schedule.schema'
import { SCHEDULE_MODES, SHIFT_HOURS, SHIFT_LABELS, SHIFT_ORDER, SHIFTS } from '../types'

type StaffOption = { staffId: string; fullName: string }
const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function CreateShiftDialog({ open, onClose, staffOptions, prefill, }: {
  open: boolean
  onClose: () => void
  staffOptions: StaffOption[]
  prefill?: { staffId?: string; workDate?: string }
}) {
  const create = useCreateSchedule()
  const { register, handleSubmit, watch, setValue, reset, formState: { errors }, } = useForm<CreateScheduleValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: { mode: SCHEDULE_MODES.SHIFT, shift: SHIFTS.MORNING, staffId: '', workDate: '', startTime: '', endTime: '', note: '' },
  })

  useEffect(() => {
    if (open) {
      reset({
        mode: SCHEDULE_MODES.SHIFT,
        shift: SHIFTS.MORNING,
        staffId: prefill?.staffId ?? '',
        workDate: prefill?.workDate ?? '',
        startTime: '',
        endTime: '',
        note: '',
      })
    }
  }, [open, prefill, reset])

  const mode = watch('mode')
  const shift = watch('shift')
  const custom = mode === SCHEDULE_MODES.CUSTOM

  const onSubmit = (v: CreateScheduleValues) => {
    create.mutate(
      {
        staffId: v.staffId,
        workDate: v.workDate,
        shift: v.shift,
        mode: v.mode,
        startTime: custom ? v.startTime || undefined : undefined,
        endTime: custom ? v.endTime || undefined : undefined,
        note: v.note || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Đã thêm ca làm')
          onClose()
        },
        onError: (e) => toast.error(e.message ?? 'Thêm ca thất bại (có thể đã có ca này)'),
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Thêm ca làm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="inline-flex rounded-lg border p-0.5 text-sm">
          <button type="button" onClick={() => setValue('mode', SCHEDULE_MODES.SHIFT)} className={`rounded-md px-3 py-1.5 ${!custom ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
            Theo ca
          </button>
          <button type="button" onClick={() => setValue('mode', SCHEDULE_MODES.CUSTOM)} className={`rounded-md px-3 py-1.5 ${custom ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
            Theo giờ
          </button>
        </div>

        <div>
          <label className="text-sm font-medium">Nhân sự</label>
          <select {...register('staffId')} className={`${inputCls} bg-background`}>
            <option value="">— Chọn nhân sự —</option>
            {staffOptions.map((s) => (
              <option key={s.staffId} value={s.staffId}>
                {s.fullName}
              </option>
            ))}
          </select>
          {errors.staffId && <p className="text-xs text-destructive">{errors.staffId.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Ngày</label>
            <input type="date" {...register('workDate')} className={inputCls} />
            {errors.workDate && <p className="text-xs text-destructive">{errors.workDate.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">{custom ? 'Buổi' : 'Ca'}</label>
            <select {...register('shift')} className={`${inputCls} bg-background`}>
              {SHIFT_ORDER.map((s) => (
                <option key={s} value={s}>
                  {SHIFT_LABELS[s]}
                  {!custom ? ` (${SHIFT_HOURS[s]})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {custom ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Giờ bắt đầu</label>
              <input type="time" {...register('startTime')} className={inputCls} />
              {errors.startTime && <p className="text-xs text-destructive">{errors.startTime.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Giờ kết thúc</label>
              <input type="time" {...register('endTime')} className={inputCls} />
              {errors.endTime && <p className="text-xs text-destructive">{errors.endTime.message}</p>}
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Giờ lấy theo ca: {SHIFT_HOURS[shift]}</p>
        )}

        <div>
          <label className="text-sm font-medium">Ghi chú</label>
          <input {...register('note')} className={inputCls} />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">
            Huỷ
          </button>
          <button
            type="submit"
            disabled={create.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {create.isPending ? 'Đang lưu…' : 'Thêm ca'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

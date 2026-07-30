import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { enumerateDates } from '@/shared/lib/week'
import { useBulkCreateSchedules } from '../hooks/useBulkCreateSchedules'
import { bulkScheduleSchema, type BulkScheduleValues } from '../schemas/schedule.schema'
import { SHIFT_HOURS, SHIFT_LABELS, SHIFT_ORDER } from '../types'

type StaffOption = { staffId: string; fullName: string }
const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function BulkScheduleDialog({ open, onClose, staffOptions, defaultFrom, defaultTo, }: {
  open: boolean
  onClose: () => void
  staffOptions: StaffOption[]
  defaultFrom: string
  defaultTo: string
}) {
  const bulk = useBulkCreateSchedules()
  const { register, handleSubmit, reset, formState: { errors }, } = useForm<BulkScheduleValues>({
    resolver: zodResolver(bulkScheduleSchema),
    defaultValues: { staffId: '', from: defaultFrom, to: defaultTo, shifts: [], note: '' },
  })

  useEffect(() => {
    if (open) reset({ staffId: '', from: defaultFrom, to: defaultTo, shifts: [], note: '' })
  }, [open, defaultFrom, defaultTo, reset])

  const onSubmit = (v: BulkScheduleValues) => {
    bulk.mutate(
      { staffId: v.staffId, dates: enumerateDates(v.from, v.to), shifts: v.shifts, note: v.note || undefined },
      {
        onSuccess: (r) => {
          toast.success(`Đã tạo ${r.created} ca, bỏ qua ${r.skipped} (trùng)`)
          onClose()
        },
        onError: (e) => toast.error(e.message ?? 'Xếp lịch thất bại'),
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Xếp lịch hàng loạt">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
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
            <label className="text-sm font-medium">Từ ngày</label>
            <input type="date" {...register('from')} className={inputCls} />
          </div>
          <div>
            <label className="text-sm font-medium">Đến ngày</label>
            <input type="date" {...register('to')} className={inputCls} />
            {errors.to && <p className="text-xs text-destructive">{errors.to.message}</p>}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Các ca áp dụng</label>
          <div className="mt-1 flex flex-wrap gap-4">
            {SHIFT_ORDER.map((s) => (
              <label key={s} className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" value={s} {...register('shifts')} />
                {SHIFT_LABELS[s]} <span className="text-xs text-muted-foreground">({SHIFT_HOURS[s]})</span>
              </label>
            ))}
          </div>
          {errors.shifts && <p className="text-xs text-destructive">{errors.shifts.message}</p>}
        </div>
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
            disabled={bulk.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {bulk.isPending ? 'Đang xếp…' : 'Xếp lịch'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useCopySchedules } from '../hooks/useScheduleMutations'
import { copyScheduleSchema, type CopyScheduleValues } from '../schemas/schedule.schema'

type StaffOption = { staffId: string; fullName: string }
const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function CopyWeekDialog({ open, onClose, staffOptions, defaultSourceFrom, defaultSourceTo, defaultTargetFrom, }: {
  open: boolean
  onClose: () => void
  staffOptions: StaffOption[]
  defaultSourceFrom: string
  defaultSourceTo: string
  defaultTargetFrom: string
}) {
  const copy = useCopySchedules()
  const { register, handleSubmit, reset, formState: { errors }, } = useForm<CopyScheduleValues>({
    resolver: zodResolver(copyScheduleSchema),
    defaultValues: { sourceFrom: defaultSourceFrom, sourceTo: defaultSourceTo, targetFrom: defaultTargetFrom, staffId: '' },
  })

  useEffect(() => {
    if (open) reset({ sourceFrom: defaultSourceFrom, sourceTo: defaultSourceTo, targetFrom: defaultTargetFrom, staffId: '' })
  }, [open, defaultSourceFrom, defaultSourceTo, defaultTargetFrom, reset])

  const onSubmit = (v: CopyScheduleValues) => {
    copy.mutate(
      { sourceFrom: v.sourceFrom, sourceTo: v.sourceTo, targetFrom: v.targetFrom, staffId: v.staffId || undefined },
      {
        onSuccess: (r) => {
          toast.success(`Chép ${r.created} ca (${r.skipped} bỏ qua)`)
          onClose()
        },
        onError: (e) => toast.error(e.message ?? 'Sao chép thất bại'),
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title="Sao chép lịch">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <p className="text-sm text-muted-foreground">Chép ca từ kỳ nguồn sang kỳ đích (bỏ qua ca đã có).</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Nguồn từ</label>
            <input type="date" {...register('sourceFrom')} className={inputCls} />
          </div>
          <div>
            <label className="text-sm font-medium">Nguồn đến</label>
            <input type="date" {...register('sourceTo')} className={inputCls} />
            {errors.sourceTo && <p className="text-xs text-destructive">{errors.sourceTo.message}</p>}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Đích bắt đầu từ</label>
          <input type="date" {...register('targetFrom')} className={inputCls} />
        </div>
        <div>
          <label className="text-sm font-medium">Nhân sự (bỏ trống = cả phòng)</label>
          <select {...register('staffId')} className={`${inputCls} bg-background`}>
            <option value="">Tất cả nhân sự</option>
            {staffOptions.map((s) => (
              <option key={s.staffId} value={s.staffId}>
                {s.fullName}
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">
            Huỷ
          </button>
          <button
            type="submit"
            disabled={copy.isPending}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {copy.isPending ? 'Đang chép…' : 'Sao chép'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

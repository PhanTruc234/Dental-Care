import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/shared/components/Modal'
import { formatDate } from '@/lib/formatDate'
import { useDeleteSchedule } from '../hooks/useDeleteSchedule'
import { useUpdateSchedule } from '../hooks/useUpdateSchedule'
import { SHIFT_LABELS, type ScheduleItem } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function EditShiftDialog({ schedule, onClose, }: {
  schedule: ScheduleItem | null
  onClose: () => void
}) {
  const update = useUpdateSchedule()
  const del = useDeleteSchedule()
  const [isWorking, setIsWorking] = useState(true)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (schedule) {
      setIsWorking(schedule.isWorking)
      setNote(schedule.note ?? '')
    }
  }, [schedule])

  const save = () => {
    if (!schedule) return
    update.mutate(
      { id: schedule.scheduleId, body: { isWorking, note: note || null } },
      {
        onSuccess: () => {
          toast.success('Đã cập nhật ca làm')
          onClose()
        },
        onError: (e) => toast.error(e.message ?? 'Cập nhật thất bại'),
      },
    )
  }

  const remove = () => {
    if (!schedule) return
    if (!window.confirm('Xoá ca làm này?')) return
    del.mutate(schedule.scheduleId, {
      onSuccess: () => {
        toast.success('Đã xoá ca làm')
        onClose()
      },
      onError: (e) => toast.error(e.message ?? 'Xoá thất bại'),
    })
  }

  return (
    <Modal open={!!schedule} onClose={onClose} title="Ca làm việc">
      {schedule && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            <b className="text-foreground">{schedule.staffName}</b> · {SHIFT_LABELS[schedule.shift]} ·{' '}
            {formatDate(schedule.workDate)}
          </p>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isWorking} onChange={(e) => setIsWorking(e.target.checked)} />
            Đang làm (bỏ chọn = nghỉ / báo bận)
          </label>

          <div>
            <label className="text-sm font-medium">Ghi chú</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={remove}
              disabled={del.isPending}
              className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-60"
            >
              <Trash2 className="size-4" /> Xoá
            </button>
            <div className="flex gap-2">
              <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">
                Huỷ
              </button>
              <button
                onClick={save}
                disabled={update.isPending}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}

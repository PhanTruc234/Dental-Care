import dayjs from 'dayjs'
import { Link } from 'react-router-dom'
import { useAppointments } from '@/features/appointments/hooks/useAppointments'
import { STATUS_BADGE, STATUS_LABELS } from '@/features/appointments/types'

export function TodayAppointments() {
    const from = dayjs().startOf('day').toISOString()
    const to = dayjs().endOf('day').toISOString()
    const { data, isLoading } = useAppointments({ from, to, limit: 100 })
    const items = (data?.items ?? [])
        .slice()
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
        .slice(0, 6)

    return (
        <div className="rounded-xl border bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">Lịch hẹn hôm nay</span>
                <Link to="/admin/appointments" className="text-xs text-primary hover:underline">Mở lịch</Link>
            </div>
            {isLoading ? (
                <div className="py-8 text-center text-sm text-muted-foreground">Đang tải…</div>
            ) : items.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">Hôm nay chưa có lịch hẹn.</div>
            ) : (
                <div className="text-sm">
                    {items.map((a) => (
                        <div key={a.appointmentId} className="flex items-center justify-between border-b py-2 last:border-0">
                            <span><b>{dayjs(a.scheduledAt).format('HH:mm')}</b> · {a.patient.fullName}</span>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[a.status]}`}>{STATUS_LABELS[a.status]}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
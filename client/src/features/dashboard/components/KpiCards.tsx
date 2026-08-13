import type { DashboardSummary } from '../type'
import { formatMoney } from '@/lib/formatMoney'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

const Delta = ({ pct }: { pct: number }) => {
    if (!pct) return <span className="text-xs text-muted-foreground">— so kỳ trước</span>
    const up = pct > 0
    const Icon = up ? ArrowUpRight : ArrowDownRight
    return (
        <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? 'text-emerald-600' : 'text-red-500'}`}>
            <Icon className="size-3.5" />{Math.abs(pct)}% so kỳ trước
        </span>
    )
}
export const KpiCards = ({ s }: { s: DashboardSummary }) => {

    const a = s.appointmentsToday
    return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border bg-card p-4">
                <div className="text-sm text-muted-foreground">Doanh thu hôm nay</div>
                <div className="mt-1 text-2xl font-bold">{formatMoney(s.revenue.today)}</div>
                <div className="mt-1"><Delta pct={s.revenue.todayDeltaPct} /></div>
            </div>
            <div className="rounded-xl border bg-card p-4">
                <div className="text-sm text-muted-foreground">Doanh thu tháng này</div>
                <div className="mt-1 text-2xl font-bold">{formatMoney(s.revenue.month)}</div>
                <div className="mt-1"><Delta pct={s.revenue.monthDeltaPct} /></div>
            </div>
            <div className="rounded-xl border bg-card p-4">
                <div className="text-sm text-muted-foreground">Công nợ phải thu</div>
                <div className="mt-1 text-2xl font-bold text-amber-600">{formatMoney(s.receivables.totalOutstanding)}</div>
                <div className="mt-1 text-xs text-muted-foreground">{s.receivables.invoiceCount} hoá đơn chưa thu</div>
            </div>
            <div className="rounded-xl border bg-card p-4">
                <div className="text-sm text-muted-foreground">Lịch hẹn hôm nay</div>
                <div className="mt-1 text-2xl font-bold">{a.total}</div>
                <div className="mt-1 text-xs text-muted-foreground">{a.byStatus.CHECKED_IN} đang chờ · {a.byStatus.NO_SHOW} vắng</div>
            </div>
        </div>
    )
}

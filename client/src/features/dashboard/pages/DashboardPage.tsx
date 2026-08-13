import { RefreshCw } from 'lucide-react'
import { useAuthStore } from '@/features/auth'
import { ROLES } from '@/shared/constants/roles'
import { useSummary } from '../hooks/useSummary'
import { KpiCards } from '../components/KpiCards'
import { RevenueChart } from '../components/RevenueChart'
import { PaymentMixChart } from '../components/PaymentMixChart'
import { UnpaidInvoices } from '../components/UnpaidInvoices'
import { TodayAppointments } from '../components/TodayAppointments'
import { StockAlerts } from '../components/StockAlerts'

const DashboardSkeleton = () => {
    return (
        <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl border bg-muted/40" />)}
            </div>
            <div className="grid gap-3 lg:grid-cols-[1.7fr_1fr]">
                <div className="h-72 animate-pulse rounded-xl border bg-muted/40" />
                <div className="h-72 animate-pulse rounded-xl border bg-muted/40" />
            </div>
        </div>
    )
}
const DashboardPage = () => {
    const user = useAuthStore((s) => s.user)
    const isAdmin = user?.role === ROLES.ADMIN
    const { data, isLoading, isError, isFetching, refetch } = useSummary(isAdmin)

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Tổng quan</h1>
                    <p className="text-sm text-muted-foreground">
                        {isAdmin ? 'Sức khoẻ kinh doanh & vận hành hôm nay' : 'Lịch làm việc hôm nay của bạn'}
                    </p>
                </div>
                {isAdmin && (
                    <button onClick={() => refetch()} disabled={isFetching}
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted disabled:opacity-60">
                        <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} /> Làm mới
                    </button>
                )}
            </div>

            {!isAdmin ? (
                <TodayAppointments />
            ) : isLoading ? (
                <DashboardSkeleton />
            ) : isError || !data ? (
                <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 text-center text-sm text-destructive">
                    Không tải được số liệu.{' '}
                    <button onClick={() => refetch()} className="underline">Thử lại</button>
                </div>
            ) : (
                <>
                    <KpiCards s={data} />
                    <div className="grid gap-3 lg:grid-cols-[1.7fr_1fr]">
                        <RevenueChart daily={data.revenue.daily} />
                        <PaymentMixChart byMethod={data.revenue.byMethod} serviceVsMedicine={data.revenue.serviceVsMedicine} />
                    </div>
                    <div className="grid gap-3 lg:grid-cols-2">
                        <UnpaidInvoices />
                        <TodayAppointments />
                    </div>
                    <StockAlerts />
                </>
            )}
        </div>
    )
}
export default DashboardPage

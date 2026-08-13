import type { PaymentMethod } from '@/features/invoices'

export type MethodAmount = { method: PaymentMethod; amount: number }
export type DailyPoint = { date: string; amount: number }

export type DashboardSummary = {
    revenue: {
        today: number
        todayDeltaPct: number
        month: number
        monthDeltaPct: number
        byMethod: MethodAmount[]
        serviceVsMedicine: { service: number; medicine: number }
        daily: DailyPoint[]
    }
    receivables: { totalOutstanding: number; invoiceCount: number }
    appointmentsToday: {
        total: number
        byStatus: {
            PENDING: number; CONFIRMED: number; CHECKED_IN: number
            COMPLETED: number; CANCELLED: number; NO_SHOW: number
        }
    }
}
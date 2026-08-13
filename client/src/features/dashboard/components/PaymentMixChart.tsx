import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/features/invoices'
import type { MethodAmount } from '../type';

const COLORS: Record<PaymentMethod, string> = { CASH: '#0d9488', TRANSFER: '#3b82f6', CARD: '#f59e0b', PAYOS: '#8b5cf6' }

type Props = { byMethod: MethodAmount[]; serviceVsMedicine: { service: number; medicine: number } }

export function PaymentMixChart({ byMethod, serviceVsMedicine }: Props) {
    const data = byMethod.filter((m) => m.amount > 0)
    const total = data.reduce((s, m) => s + m.amount, 0)
    const { service, medicine } = serviceVsMedicine
    const svcTotal = service + medicine
    const pctOf = (n: number, t: number) => (t > 0 ? Math.round((n / t) * 100) : 0)

    return (
        <div className="rounded-xl border bg-card p-4">
            <div className="mb-2 text-sm font-semibold">Cơ cấu thanh toán (tháng)</div>
            {total === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">Chưa có giao dịch trong tháng.</div>
            ) : (
                <div className="flex items-center gap-4">
                    <ResponsiveContainer width={120} height={120}>
                        <PieChart>
                            <Pie data={data} dataKey="amount" nameKey="method" innerRadius={34} outerRadius={56} paddingAngle={2} stroke="none">
                                {data.map((m) => <Cell key={m.method} fill={COLORS[m.method]} />)}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex-1 space-y-1 text-sm">
                        {data.map((m) => (
                            <div key={m.method} className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-2">
                                    <span className="size-2.5 rounded-sm" style={{ background: COLORS[m.method] }} />
                                    {PAYMENT_METHOD_LABELS[m.method]}
                                </span>
                                <span className="text-muted-foreground">{pctOf(m.amount, total)}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <div className="mt-3 flex justify-between border-t pt-3 text-sm">
                <span className="text-muted-foreground">Dịch vụ <b className="text-foreground">{pctOf(service, svcTotal)}%</b></span>
                <span className="text-muted-foreground">Thuốc <b className="text-foreground">{pctOf(medicine, svcTotal)}%</b></span>
            </div>
        </div>
    )
}
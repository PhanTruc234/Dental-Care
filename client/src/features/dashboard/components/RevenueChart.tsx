import { useState } from 'react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMoney } from '@/lib/formatMoney'
import type { DailyPoint } from '../type'

const RANGES = [7, 14, 30]
const compact = (v: number) =>
    new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 }).format(v)

export function RevenueChart({ daily }: { daily: DailyPoint[] }) {
    const [range, setRange] = useState(30)
    const data = daily.slice(-range).map((d) => ({ label: d.date.slice(5), amount: d.amount }))

    return (
        <div className="rounded-xl border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold">Doanh thu thực thu</span>
                <div className="flex gap-1">
                    {RANGES.map((r) => (
                        <button key={r} onClick={() => setRange(r)}
                            className={`rounded-md px-2 py-1 text-xs ${range === r ? 'bg-primary text-primary-foreground' : 'border text-muted-foreground hover:bg-muted'}`}>
                            {r} ngày
                        </button>
                    ))}
                </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
                    <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11 }}
                        interval="preserveStartEnd"
                        minTickGap={28}
                        tickLine={false}
                        axisLine={false} />
                    <YAxis
                        tickFormatter={compact}
                        width={44}
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false} />
                    <Tooltip
                        formatter={(v) => [formatMoney(Number(v)), 'Doanh thu']} labelFormatter={(l) => `Ngày ${l}`} />
                    <Area
                        type="monotone"
                        dataKey="amount"
                        stroke="#0d9488"
                        fill="#5eead4"
                        fillOpacity={0.25}
                        strokeWidth={2} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Wallet } from 'lucide-react'
import { formatMoney } from '@/lib/formatMoney'
import { SalaryDialog } from '../components/SalaryDialog'
import { PAYROLL_STATUS_BADGES, PAYROLL_STATUS_LABELS, PAYROLL_STATUSES, type PayrollStatus } from '../types'
import { usePayrolls } from '../hooks/usePayrolls'
import { GeneratePayrollDialog } from '../components/GeneratePayrollDialog'

const LIMIT = 20
const now = new Date()

export default function PayrollPage() {
    const navigate = useNavigate()
    const [genOpen, setGenOpen] = useState(false)
    const [salaryOpen, setSalaryOpen] = useState(false)
    const [month, setMonth] = useState<number | ''>(now.getMonth() + 1)
    const [year, setYear] = useState(now.getFullYear())
    const [status, setStatus] = useState<PayrollStatus | ''>('')
    const [page, setPage] = useState(1)

    const { data, isLoading } = usePayrolls({
        page, limit: LIMIT, year,
        month: month || undefined, status: status || undefined,
    })

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Bảng lương</h1>
                    <p className="text-sm text-muted-foreground">Lương cứng + hoa hồng + thưởng/phạt, tính tự động theo chấm công</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setSalaryOpen(true)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"><Wallet className="size-4" /> Thiết lập lương</button>
                    <button onClick={() => setGenOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"><Plus className="size-4" /> Tạo bảng lương</button>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <select value={month} onChange={(e) => { setMonth(e.target.value ? +e.target.value : ''); setPage(1) }} className="rounded-lg border bg-background px-3 py-1.5 text-sm">
                    <option value="">Tất cả tháng</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>Tháng {m}</option>)}
                </select>
                <input type="number" value={year} onChange={(e) => { setYear(+e.target.value); setPage(1) }} className="w-24 rounded-lg border bg-background px-3 py-1.5 text-sm" />
                <select value={status} onChange={(e) => { setStatus(e.target.value as PayrollStatus | ''); setPage(1) }} className="rounded-lg border bg-background px-3 py-1.5 text-sm">
                    <option value="">Tất cả trạng thái</option>
                    {Object.values(PAYROLL_STATUSES).map((s) => <option key={s} value={s}>{PAYROLL_STATUS_LABELS[s]}</option>)}
                </select>
            </div>

            <div className="overflow-hidden rounded-xl border bg-card">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                                <th className="px-4 py-3 font-medium">Nhân viên</th>
                                <th className="px-4 py-3 font-medium">Kỳ</th>
                                <th className="px-4 py-3 text-right font-medium">Cơ bản</th>
                                <th className="px-4 py-3 text-right font-medium">Hoa hồng</th>
                                <th className="px-4 py-3 text-right font-medium">Thưởng</th>
                                <th className="px-4 py-3 text-right font-medium">Phạt/Trừ</th>
                                <th className="px-4 py-3 text-right font-medium">Thực nhận</th>
                                <th className="px-4 py-3 font-medium">Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
                            {!isLoading && (data?.items ?? []).length === 0 && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Chưa có bảng lương kỳ này.</td></tr>}
                            {(data?.items ?? []).map((p) => (
                                <tr key={p.payrollId} onClick={() => navigate(`/admin/payrolls/${p.payrollId}`)} className="cursor-pointer border-b last:border-0 hover:bg-muted/30">
                                    <td className="px-4 py-3 font-medium">{p.staffName}</td>
                                    <td className="px-4 py-3 text-muted-foreground">{p.month}/{p.year}</td>
                                    <td className="px-4 py-3 text-right">{formatMoney(p.baseSalary)}</td>
                                    <td className="px-4 py-3 text-right text-emerald-600">{formatMoney(p.commission)}</td>
                                    <td className="px-4 py-3 text-right">{formatMoney(p.bonus)}</td>
                                    <td className="px-4 py-3 text-right text-red-500">{p.penalty ? `-${formatMoney(p.penalty)}` : formatMoney(0)}</td>
                                    <td className="px-4 py-3 text-right font-semibold">{formatMoney(p.totalSalary)}</td>
                                    <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PAYROLL_STATUS_BADGES[p.status]}`}>{PAYROLL_STATUS_LABELS[p.status]}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {(data?.meta.total ?? 0) > 0 && (
                    <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
                        <span className="text-muted-foreground">{data?.meta.total} bảng lương</span>
                        <div className="flex items-center gap-2">
                            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /> Trước</button>
                            <span className="text-muted-foreground">Trang {page}/{data?.meta.totalPages ?? 1}</span>
                            <button disabled={page >= (data?.meta.totalPages ?? 1)} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40">Sau <ChevronRight className="size-4" /></button>
                        </div>
                    </div>
                )}
            </div>

            <GeneratePayrollDialog open={genOpen} onClose={() => setGenOpen(false)} />
            <SalaryDialog open={salaryOpen} onClose={() => setSalaryOpen(false)} />
        </div>
    )
}
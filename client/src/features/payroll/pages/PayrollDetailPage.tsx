import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Ban, BadgeCheck, Plus, Trash2, Wallet } from 'lucide-react'
import { formatMoney } from '@/lib/formatMoney'
import { formatDate } from '@/lib/formatDate'

import { AddAdjustmentDialog } from '../components/AddAdjustmentDialog'
import {
    ITEM_TYPE_LABELS, NEGATIVE_TYPES, PAYROLL_STATUS_BADGES, PAYROLL_STATUS_LABELS, SYSTEM_TYPES,
} from '../types'
import { usePayroll } from '../hooks/usePayroll'
import { useRemovePayrollItem } from '../hooks/useRemovePayrollItem'
import { useConfirmPayroll } from '../hooks/useConfirmPayroll'
import { usePayPayroll } from '../hooks/usePayPayroll'
import { useCancelPayroll } from '../hooks/useCancelPayroll'

export default function PayrollDetailPage() {
    const { payrollId = '' } = useParams()
    const navigate = useNavigate()
    const { data: p, isLoading, isError } = usePayroll(payrollId)
    const [addOpen, setAddOpen] = useState(false)
    const removeItem = useRemovePayrollItem(payrollId)
    const confirm = useConfirmPayroll()
    const pay = usePayPayroll()
    const cancel = useCancelPayroll()

    if (isLoading) return <div className="p-10 text-center text-sm text-muted-foreground">Đang tải…</div>
    if (isError || !p) return <div className="p-10 text-center text-sm text-destructive">Không tìm thấy bảng lương.</div>

    const isDraft = p.status === 'DRAFT'
    const signed = (type: string, amount: number) => (NEGATIVE_TYPES.includes(type as never) ? -amount : amount)

    const doConfirm = () => confirm.mutate(payrollId, { onSuccess: () => toast.success('Đã chốt'), onError: (e) => toast.error(e.message ?? 'Lỗi') })
    const doPay = () => { if (window.confirm('Xác nhận đã chi lương?')) pay.mutate(payrollId, { onSuccess: () => toast.success('Đã chi lương'), onError: (e) => toast.error(e.message ?? 'Lỗi') }) }
    const doCancel = () => { const reason = window.prompt('Lý do huỷ?') ?? undefined; cancel.mutate({ id: payrollId, reason }, { onSuccess: () => toast.success('Đã huỷ'), onError: (e) => toast.error(e.message ?? 'Lỗi') }) }

    return (
        <div className="mx-auto max-w-3xl space-y-5">
            <button onClick={() => navigate('/admin/payrolls')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Quay lại</button>

            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold">{p.staffName}</h1>
                    <p className="text-sm text-muted-foreground">{p.employeeCode} · Kỳ lương {p.month}/{p.year}{p.paidAt && ` · chi ${formatDate(p.paidAt)}`}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${PAYROLL_STATUS_BADGES[p.status]}`}>{PAYROLL_STATUS_LABELS[p.status]}</span>
            </div>

            <div className="rounded-xl border bg-card">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <span className="inline-flex items-center gap-2 font-semibold"><Wallet className="size-4" /> Phiếu lương</span>
                    {isDraft && <button onClick={() => setAddOpen(true)} className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Plus className="size-3.5" /> Thêm khoản</button>}
                </div>
                <table className="w-full text-sm">
                    <tbody>
                        {p.items.map((it) => (
                            <tr key={it.payrollItemId} className="border-b last:border-0">
                                <td className="px-4 py-2">
                                    <span className="font-medium">{ITEM_TYPE_LABELS[it.type]}</span>
                                    {it.note && <span className="block text-xs text-muted-foreground">{it.note}</span>}
                                </td>
                                <td className={`px-4 py-2 text-right font-medium ${NEGATIVE_TYPES.includes(it.type) ? 'text-red-500' : it.type === 'COMMISSION' ? 'text-emerald-600' : ''}`}>
                                    {formatMoney(signed(it.type, it.amount))}
                                </td>
                                <td className="w-10 px-2">
                                    {isDraft && !SYSTEM_TYPES.includes(it.type) && (
                                        <button onClick={() => removeItem.mutate(it.payrollItemId)} className="text-destructive"><Trash2 className="size-4" /></button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="flex items-center justify-between border-t px-4 py-3">
                    <span className="text-sm text-muted-foreground">Thực nhận</span>
                    <span className="text-lg font-bold">{formatMoney(p.totalSalary)}</span>
                </div>
            </div>

            <div className="flex justify-end gap-2">
                {(isDraft || p.status === 'CONFIRMED') && (
                    <button onClick={doCancel} className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-4 py-2 text-sm text-destructive hover:bg-destructive/10"><Ban className="size-4" /> Huỷ</button>
                )}
                {isDraft && (
                    <button onClick={doConfirm} disabled={confirm.isPending} className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"><BadgeCheck className="size-4" /> Chốt bảng lương</button>
                )}
                {p.status === 'CONFIRMED' && (
                    <button onClick={doPay} disabled={pay.isPending} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"><Wallet className="size-4" /> Đã chi lương</button>
                )}
            </div>

            <AddAdjustmentDialog payrollId={payrollId} open={addOpen} onClose={() => setAddOpen(false)} />
        </div>
    )
}
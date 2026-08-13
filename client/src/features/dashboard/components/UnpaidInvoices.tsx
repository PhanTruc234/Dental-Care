import { Link } from 'react-router-dom'
import { useInvoices } from '@/features/invoices'
import { formatMoney } from '@/lib/formatMoney'

export function UnpaidInvoices() {
    const unpaid = useInvoices({ status: 'UNPAID', limit: 20 })
    const partial = useInvoices({ status: 'PARTIALLY_PAID', limit: 20 })
    const loading = unpaid.isLoading || partial.isLoading
    const rows = [...(unpaid.data?.items ?? []), ...(partial.data?.items ?? [])]
        .map((i) => ({ ...i, remaining: i.finalAmount - i.paid }))
        .sort((a, b) => b.remaining - a.remaining)
        .slice(0, 5)

    return (
        <div className="rounded-xl border bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">Hoá đơn chưa thu</span>
                <Link to="/admin/invoices" className="text-xs text-primary hover:underline">Xem tất cả</Link>
            </div>
            {loading ? (
                <div className="py-8 text-center text-sm text-muted-foreground">Đang tải…</div>
            ) : rows.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">Không có hoá đơn chưa thu.</div>
            ) : (
                <table className="w-full text-sm">
                    <tbody>
                        {rows.map((i) => (
                            <tr key={i.invoiceId} className="border-b last:border-0">
                                <td className="py-2">
                                    <Link to={`/admin/invoices/${i.invoiceId}`} className="font-medium hover:text-primary">{i.invoiceNo}</Link>
                                </td>
                                <td className="py-2 text-muted-foreground">{i.patientName}</td>
                                <td className="py-2 text-right font-medium text-amber-600">{formatMoney(i.remaining)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    )
}
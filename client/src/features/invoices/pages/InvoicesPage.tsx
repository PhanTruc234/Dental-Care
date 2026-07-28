import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Eye, Plus, ReceiptText } from 'lucide-react'
import { formatDateTime } from '@/lib/formatDate'
import { formatMoney } from '@/lib/formatMoney'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ROLES } from '@/shared/constants/roles'
import { CreateInvoiceDialog } from '../components/CreateInvoiceDialog'
import { useInvoices } from '../hooks/useInvoices'
import {
  INVOICE_STATUSES,
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  type InvoiceStatus,
} from '../types'

const LIMIT = 12
const inputClass = 'rounded-md border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export default function InvoicesPage() {
  const navigate = useNavigate()
  const role = useAuthStore((state) => state.user?.role)
  const canManage = role === ROLES.ADMIN || role === ROLES.RECEPTIONIST
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<InvoiceStatus | ''>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => setPage(1), [status, from, to])

  const invoices = useInvoices({
    page,
    limit: LIMIT,
    status: status || undefined,
    from: from || undefined,
    to: to || undefined,
  })
  const items = invoices.data?.items ?? []
  const total = invoices.data?.meta.total ?? 0
  const totalPages = invoices.data?.meta.totalPages ?? 1
  const firstItem = total === 0 ? 0 : (page - 1) * LIMIT + 1
  const lastItem = Math.min(page * LIMIT, total)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Hóa đơn</h1>
          <p className="text-sm text-muted-foreground">Theo dõi công nợ, thu tiền và đối soát thanh toán PayOS</p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90"
          >
            <Plus className="size-4" /> Lập hóa đơn
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Trạng thái</label>
          <select value={status} onChange={(event) => setStatus(event.target.value as InvoiceStatus | '')} className={inputClass}>
            <option value="">Tất cả trạng thái</option>
            {Object.values(INVOICE_STATUSES).map((value) => (
              <option key={value} value={value}>{INVOICE_STATUS_LABELS[value]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Từ ngày</label>
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Đến ngày</label>
          <input type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} className={inputClass} />
        </div>
        {(status || from || to) && (
          <button
            type="button"
            onClick={() => {
              setStatus('')
              setFrom('')
              setTo('')
            }}
            className="rounded-md border px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Xoá bộ lọc
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Số hóa đơn</th>
                <th className="px-4 py-3 font-medium">Bệnh nhân</th>
                <th className="px-4 py-3 font-medium">Ngày lập</th>
                <th className="px-4 py-3 text-right font-medium">Tổng tiền</th>
                <th className="px-4 py-3 text-right font-medium">Đã thu</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {invoices.isLoading && Array.from({ length: 6 }).map((_, row) => (
                <tr key={row} className="border-b last:border-0">
                  {Array.from({ length: 7 }).map((__, cell) => (
                    <td key={cell} className="px-4 py-3">
                      <div className="h-4 w-full max-w-28 animate-pulse rounded bg-muted" />
                    </td>
                  ))}
                </tr>
              ))}

              {!invoices.isLoading && items.map((invoice) => (
                <tr
                  key={invoice.invoiceId}
                  onClick={() => navigate(`/admin/invoices/${invoice.invoiceId}`)}
                  className="cursor-pointer border-b transition last:border-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3 font-semibold">{invoice.invoiceNo}</td>
                  <td className="px-4 py-3">{invoice.patientName}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatDateTime(invoice.issuedAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium">{formatMoney(invoice.finalAmount)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <span className={invoice.paid >= invoice.finalAmount ? 'font-medium text-emerald-600' : ''}>
                      {formatMoney(invoice.paid)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${INVOICE_STATUS_BADGES[invoice.status]}`}>
                      {INVOICE_STATUS_LABELS[invoice.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        navigate(`/admin/invoices/${invoice.invoiceId}`)
                      }}
                      className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary hover:bg-muted"
                    >
                      <Eye className="size-3.5" /> Xem
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!invoices.isLoading && invoices.isError && (
          <div className="p-10 text-center text-sm text-destructive">Không tải được danh sách hóa đơn.</div>
        )}
        {!invoices.isLoading && !invoices.isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <ReceiptText className="size-6" />
            </span>
            <p className="font-medium">Chưa có hóa đơn phù hợp</p>
            <p className="text-sm text-muted-foreground">
              {status || from || to ? 'Thử thay đổi bộ lọc để xem thêm kết quả.' : 'Lập hóa đơn đầu tiên từ hồ sơ điều trị hoặc đơn thuốc bán lẻ.'}
            </p>
          </div>
        )}

        {total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">
              Hiển thị {firstItem}-{lastItem} của {total} hóa đơn{invoices.isFetching ? ' · đang cập nhật...' : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="size-4" /> Trước
              </button>
              <span className="text-muted-foreground">Trang {page}/{totalPages}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"
              >
                Sau <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {canManage && createOpen && <CreateInvoiceDialog onClose={() => setCreateOpen(false)} />}
    </div>
  )
}

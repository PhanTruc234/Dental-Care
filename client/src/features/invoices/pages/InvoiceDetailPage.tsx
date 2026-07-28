import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Ban,
  Banknote,
  Download,
  FileText,
  LoaderCircle,
  QrCode,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { formatDateTime } from '@/lib/formatDate'
import { formatMoney } from '@/lib/formatMoney'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ROLES } from '@/shared/constants/roles'
import { openInvoicePdf } from '../api/invoicePdf'
import { CancelInvoiceDialog } from '../components/CancelInvoiceDialog'
import { PayosPaymentDialog } from '../components/PayosPaymentDialog'
import { RecordPaymentDialog } from '../components/RecordPaymentDialog'
import { useInvoice } from '../hooks/useInvoices'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../types'

export default function InvoiceDetailPage() {
  const { invoiceId = '' } = useParams()
  const navigate = useNavigate()
  const role = useAuthStore((state) => state.user?.role)
  const invoiceQuery = useInvoice(invoiceId)
  const [recordOpen, setRecordOpen] = useState(false)
  const [payosOpen, setPayosOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [openingPdf, setOpeningPdf] = useState(false)

  if (invoiceQuery.isLoading) {
    return (
      <div className="grid min-h-72 place-items-center text-muted-foreground">
        <LoaderCircle className="size-7 animate-spin" />
      </div>
    )
  }

  if (invoiceQuery.isError || !invoiceQuery.data) {
    return (
      <div className="rounded-lg border bg-card p-10 text-center">
        <p className="font-medium text-destructive">Không tải được hóa đơn.</p>
        <button type="button" onClick={() => navigate('/admin/invoices')} className="mt-4 rounded-md border px-3 py-2 text-sm hover:bg-muted">
          Quay lại danh sách
        </button>
      </div>
    )
  }

  const invoice = invoiceQuery.data
  const canManage = role === ROLES.ADMIN || role === ROLES.RECEPTIONIST
  const canCollect = canManage && invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && invoice.remaining > 0
  const canCancel = role === ROLES.ADMIN && invoice.status !== 'CANCELLED' && invoice.paid === 0
  const progress = invoice.finalAmount > 0 ? Math.min(100, (invoice.paid / invoice.finalAmount) * 100) : 0

  const showPdf = async () => {
    setOpeningPdf(true)
    try {
      const opened = await openInvoicePdf(invoice.invoiceId, invoice.invoiceNo)
      if (!opened) toast.info('Trình duyệt đã tải PDF hóa đơn xuống máy')
    } catch {
      toast.error('Không thể mở PDF hóa đơn')
    } finally {
      setOpeningPdf(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            type="button"
            title="Quay lại danh sách"
            onClick={() => navigate('/admin/invoices')}
            className="mt-0.5 grid size-9 place-items-center rounded-md border hover:bg-muted"
          >
            <ArrowLeft className="size-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">Hóa đơn {invoice.invoiceNo}</h1>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${INVOICE_STATUS_BADGES[invoice.status]}`}>
                {INVOICE_STATUS_LABELS[invoice.status]}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">Lập lúc {formatDateTime(invoice.issuedAt)}</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => void showPdf()}
            disabled={openingPdf}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
          >
            {openingPdf ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
            PDF
          </button>
          {canCollect && (
            <>
              <button
                type="button"
                onClick={() => setRecordOpen(true)}
                className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                <Banknote className="size-4" /> Ghi nhận thu
              </button>
              <button
                type="button"
                onClick={() => setPayosOpen(true)}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                <QrCode className="size-4" /> Thanh toán PayOS
              </button>
            </>
          )}
          {canCancel && (
            <button
              type="button"
              title="Huỷ hóa đơn"
              onClick={() => setCancelOpen(true)}
              className="grid size-9 place-items-center rounded-md border border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              <Ban className="size-4" />
            </button>
          )}
        </div>
      </div>

      {invoice.status === 'CANCELLED' && (
        <div className="rounded-md border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm">
          <strong>Hóa đơn đã huỷ.</strong>
          <span className="ml-2 text-muted-foreground">Lý do: {invoice.cancelReason ?? 'Không có thông tin'}</span>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-lg border bg-card">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <FileText className="size-4 text-primary" />
              <h2 className="font-semibold">Nội dung hóa đơn</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30 text-left text-xs uppercase text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Nội dung</th>
                    <th className="px-4 py-3 text-center font-medium">SL</th>
                    <th className="px-4 py-3 text-right font-medium">Đơn giá</th>
                    <th className="px-4 py-3 text-right font-medium">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.invoiceItemId} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.itemType === 'SERVICE' ? 'Dịch vụ' : 'Thuốc'}{item.code ? ` · ${item.code}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-center">{item.quantity}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">{formatMoney(item.unitPrice)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium">{formatMoney(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="overflow-hidden rounded-lg border bg-card">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <Banknote className="size-4 text-primary" />
              <h2 className="font-semibold">Lịch sử thanh toán</h2>
            </div>
            {invoice.payments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30 text-left text-xs uppercase text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Thời gian</th>
                      <th className="px-4 py-3 font-medium">Phương thức</th>
                      <th className="px-4 py-3 font-medium">Ghi chú</th>
                      <th className="px-4 py-3 text-right font-medium">Số tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.payments.map((payment) => (
                      <tr key={payment.paymentId} className="border-b last:border-0">
                        <td className="whitespace-nowrap px-4 py-3">{formatDateTime(payment.paidAt)}</td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            {PAYMENT_METHOD_LABELS[payment.method]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{payment.note ?? '—'}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-emerald-600">{formatMoney(payment.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">Chưa ghi nhận khoản thanh toán nào.</p>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-lg border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <UserRound className="size-4 text-primary" />
              <h2 className="font-semibold">Bệnh nhân</h2>
            </div>
            <p className="font-medium">{invoice.patient.fullName}</p>
            <p className="mt-1 text-sm text-muted-foreground">{invoice.patient.patientCode}</p>
            <p className="text-sm text-muted-foreground">{invoice.patient.phone ?? 'Chưa có số điện thoại'}</p>
            <button
              type="button"
              onClick={() => navigate(`/admin/patients/${invoice.patient.patientId}`)}
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Xem hồ sơ bệnh nhân
            </button>
          </section>

          <section className="rounded-lg border bg-card p-4">
            <h2 className="mb-4 font-semibold">Tổng thanh toán</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Tạm tính</dt>
                <dd>{formatMoney(invoice.totalAmount)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Giảm giá</dt>
                <dd>{invoice.discount > 0 ? `-${formatMoney(invoice.discount)}` : formatMoney(0)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
                <dt>Phải thu</dt>
                <dd>{formatMoney(invoice.finalAmount)}</dd>
              </div>
              <div className="flex justify-between gap-4 text-emerald-600">
                <dt>Đã thu</dt>
                <dd className="font-semibold">{formatMoney(invoice.paid)}</dd>
              </div>
              <div className="flex justify-between gap-4 text-base font-bold">
                <dt>Còn lại</dt>
                <dd className={invoice.remaining > 0 ? 'text-amber-600' : 'text-emerald-600'}>{formatMoney(invoice.remaining)}</dd>
              </div>
            </dl>

            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Tiến độ thanh toán</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </section>

          {invoice.treatmentRecordId && (
            <button
              type="button"
              onClick={() => navigate(`/admin/treatments/${invoice.treatmentRecordId}`)}
              className="w-full rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Xem hồ sơ điều trị
            </button>
          )}
        </aside>
      </div>

      {recordOpen && <RecordPaymentDialog invoice={invoice} onClose={() => setRecordOpen(false)} />}
      {payosOpen && <PayosPaymentDialog invoice={invoice} onClose={() => setPayosOpen(false)} />}
      {cancelOpen && <CancelInvoiceDialog invoice={invoice} onClose={() => setCancelOpen(false)} />}
    </div>
  )
}

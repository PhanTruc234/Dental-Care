import { useState } from 'react'
import { toast } from 'sonner'
import { formatMoney } from '@/lib/formatMoney'
import { Modal } from '@/shared/components/Modal'
import { openInvoicePdf } from '../api/invoicePdf'
import { useRecordInvoicePayment } from '../hooks/useRecordInvoicePayment'
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  type InvoiceDetail,
  type InvoiceError,
  type ManualPaymentMethod,
} from '../types'

const MANUAL_METHODS = [PAYMENT_METHODS.CASH, PAYMENT_METHODS.TRANSFER, PAYMENT_METHODS.CARD] as const
const inputClass = 'w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function RecordPaymentDialog({ invoice, onClose }: { invoice: InvoiceDetail; onClose: () => void }) {
  const [amount, setAmount] = useState(String(invoice.remaining))
  const [method, setMethod] = useState<ManualPaymentMethod>(PAYMENT_METHODS.CASH)
  const [note, setNote] = useState('')
  const payment = useRecordInvoicePayment(invoice.invoiceId)

  const submit = () => {
    const parsedAmount = Number(amount)
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > invoice.remaining) {
      toast.error(`Số tiền phải lớn hơn 0 và không vượt quá ${formatMoney(invoice.remaining)}`)
      return
    }

    payment.mutate(
      { amount: parsedAmount, method, note: note.trim() || undefined },
      {
        onSuccess: async (updated) => {
          toast.success('Đã ghi nhận thanh toán')
          onClose()
          if (updated.status === 'PAID') {
            try {
              await openInvoicePdf(updated.invoiceId, updated.invoiceNo)
            } catch {
              toast.error('Đã thanh toán nhưng chưa thể mở PDF')
            }
          }
        },
        onError: (error: InvoiceError) => toast.error(error.message ?? 'Không thể ghi nhận thanh toán'),
      },
    )
  }

  return (
    <Modal open onClose={onClose} title="Ghi nhận thanh toán">
      <div className="mb-4 flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
        <span className="text-muted-foreground">Còn phải thu</span>
        <strong>{formatMoney(invoice.remaining)}</strong>
      </div>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Số tiền *</label>
          <div className="relative">
            <input
              type="number"
              min={1}
              max={invoice.remaining}
              step={1000}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className={`${inputClass} pr-12`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">VNĐ</span>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Phương thức *</label>
          <select value={method} onChange={(event) => setMethod(event.target.value as ManualPaymentMethod)} className={inputClass}>
            {MANUAL_METHODS.map((value) => (
              <option key={value} value={value}>{PAYMENT_METHOD_LABELS[value]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Ghi chú</label>
          <textarea
            value={note}
            maxLength={300}
            rows={3}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Mã giao dịch hoặc ghi chú thu ngân"
            className={inputClass}
          />
        </div>
        <div className="flex justify-end gap-2 border-t pt-4">
          <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
          <button
            type="button"
            onClick={submit}
            disabled={payment.isPending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {payment.isPending ? 'Đang ghi nhận...' : 'Xác nhận thanh toán'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

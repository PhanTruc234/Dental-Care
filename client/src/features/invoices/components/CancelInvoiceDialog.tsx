import { useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useCancelInvoice } from '../hooks/useCancelInvoice'
import type { InvoiceDetail, InvoiceError } from '../types'

export function CancelInvoiceDialog({ invoice, onClose }: { invoice: InvoiceDetail; onClose: () => void }) {
  const [reason, setReason] = useState('')
  const cancel = useCancelInvoice(invoice.invoiceId)

  const submit = () => {
    if (reason.trim().length < 2) {
      toast.error('Vui lòng nhập lý do huỷ')
      return
    }
    cancel.mutate(reason.trim(), {
      onSuccess: () => {
        toast.success('Đã huỷ hóa đơn')
        onClose()
      },
      onError: (error: InvoiceError) => toast.error(error.message ?? 'Không thể huỷ hóa đơn'),
    })
  }

  return (
    <Modal open onClose={onClose} title="Huỷ hóa đơn">
      <p className="mb-3 text-sm text-muted-foreground">
        Hóa đơn {invoice.invoiceNo} sẽ không thể tiếp tục thanh toán. Thao tác này chỉ áp dụng khi hóa đơn chưa ghi nhận khoản thu.
      </p>
      <textarea
        autoFocus
        rows={4}
        maxLength={300}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Nhập lý do huỷ..."
        className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      <div className="mt-4 flex justify-end gap-2 border-t pt-4">
        <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm hover:bg-muted">Quay lại</button>
        <button
          type="button"
          onClick={submit}
          disabled={cancel.isPending}
          className="rounded-md bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-60"
        >
          {cancel.isPending ? 'Đang huỷ...' : 'Xác nhận huỷ'}
        </button>
      </div>
    </Modal>
  )
}

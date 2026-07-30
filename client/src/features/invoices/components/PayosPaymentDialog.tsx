import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Clock3, ExternalLink, LoaderCircle, QrCode, RefreshCw, TriangleAlert } from 'lucide-react'
import QRCode from 'qrcode'
import { toast } from 'sonner'
import { formatMoney } from '@/lib/formatMoney'
import { Modal } from '@/shared/components/Modal'
import { invoiceKeys } from '../api/invoice.keys'
import { reconcilePayment } from '../api/invoice.api'
import { openInvoicePdf } from '../api/invoicePdf'
import { useCreateInvoicePaymentLink } from '../hooks/useCreateInvoicePaymentLink'
import type { InvoiceDetail, InvoiceError, PaymentLink } from '../types'

type PaymentState = 'READY' | 'WAITING' | 'PAID' | 'EXPIRED' | 'ERROR'

const formatCountdown = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export function PayosPaymentDialog({ invoice, onClose }: { invoice: InvoiceDetail; onClose: () => void }) {
  const queryClient = useQueryClient()
  const createLink = useCreateInvoicePaymentLink(invoice.invoiceId)
  const [link, setLink] = useState<PaymentLink | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [state, setState] = useState<PaymentState>('READY')
  const [now, setNow] = useState(Date.now())
  const [lastError, setLastError] = useState('')
  const paidHandled = useRef(false)

  const secondsLeft = link
    ? Math.max(0, Math.ceil((new Date(link.expiresAt).getTime() - now) / 1000))
    : 0

  const requestLink = () => {
    setLastError('')
    createLink.mutate(undefined, {
      onSuccess: (created) => {
        setLink(created)
        setNow(Date.now())
        setState('WAITING')
      },
      onError: (error: InvoiceError) => {
        setState('ERROR')
        setLastError(error.message ?? 'Không thể tạo mã thanh toán')
      },
    })
  }

  useEffect(() => {
    const qrText = link?.qrCode ?? link?.checkoutUrl
    if (!qrText) {
      setQrDataUrl('')
      return
    }

    let active = true
    QRCode.toDataURL(qrText, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#123b42', light: '#ffffff' },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl)
      })
      .catch(() => {
        if (active) setLastError('Không thể hiển thị mã QR')
      })

    return () => {
      active = false
    }
  }, [link])

  useEffect(() => {
    if (!link || state !== 'WAITING') return
    const clock = window.setInterval(() => setNow(Date.now()), 1_000)
    return () => window.clearInterval(clock)
  }, [link, state])

  useEffect(() => {
    if (!link || state !== 'WAITING') return

    let active = true
    let inFlight = false
    let finished = false
    let timer: number | undefined

    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer)
      timer = undefined
    }

    const checkPayment = async () => {
      if (!active || inFlight || finished) return
      if (Date.now() > new Date(link.expiresAt).getTime()) {
        finished = true
        stop()
        setState('EXPIRED')
        return
      }

      inFlight = true
      try {
        const updated = await reconcilePayment(invoice.invoiceId)
        if (!active) return

        queryClient.setQueryData(invoiceKeys.detail(invoice.invoiceId), updated)
        void queryClient.invalidateQueries({ queryKey: invoiceKeys.all })
        setLastError('')

        if (updated.status === 'PAID' && !paidHandled.current) {
          paidHandled.current = true
          finished = true
          stop()
          setState('PAID')
          toast.success('PayOS đã xác nhận thanh toán thành công')
          try {
            const opened = await openInvoicePdf(updated.invoiceId, updated.invoiceNo)
            if (!opened) toast.info('Trình duyệt đã tải PDF hóa đơn xuống máy')
          } catch {
            toast.error('Đã thanh toán nhưng chưa thể mở PDF hóa đơn')
          }
        }
      } catch (error) {
        if (!active) return
        const message = (error as InvoiceError)?.message ?? 'Mất kết nối khi đối soát, hệ thống sẽ thử lại'
        setLastError(message)
        if (message.toLowerCase().includes('không có link')) {
          finished = true
          stop()
          setState('ERROR')
        }
      } finally {
        inFlight = false
      }
    }

    timer = window.setInterval(() => void checkPayment(), 5_000)
    return () => {
      active = false
      stop()
    }
  }, [invoice.invoiceId, link, queryClient, state])

  useEffect(() => {
    if (state === 'WAITING' && link && now > new Date(link.expiresAt).getTime()) {
      setState('EXPIRED')
    }
  }, [link, now, state])

  return (
    <Modal open onClose={onClose} title="Thanh toán chuyển khoản PayOS" maxWidth="max-w-lg">
      {state === 'READY' && (
        <div className="py-6 text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
            <QrCode className="size-7" />
          </span>
          <p className="font-medium">Tạo mã thanh toán cho hóa đơn {invoice.invoiceNo}</p>
          <p className="mt-1 text-2xl font-bold">{formatMoney(invoice.remaining)}</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Mã có hiệu lực trong 15 phút
          </p>
          <button
            type="button"
            onClick={requestLink}
            disabled={createLink.isPending}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {createLink.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <QrCode className="size-4" />}
            {createLink.isPending ? 'Đang tạo mã...' : 'Tạo mã thanh toán'}
          </button>
        </div>
      )}

      {state === 'WAITING' && link && (
        <div className="text-center">
          <div className="mx-auto grid min-h-72 w-full max-w-72 place-items-center rounded-md border bg-white p-3">
            {qrDataUrl
              ? <img src={qrDataUrl} alt={`Mã QR thanh toán hóa đơn ${invoice.invoiceNo}`} className="size-full" />
              : <LoaderCircle className="size-8 animate-spin text-primary" />}
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-300">
            <RefreshCw className="size-4 animate-spin" />
            Đang chờ ngân hàng xác nhận
          </div>
          <div className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <Clock3 className="size-4" /> Còn {formatCountdown(secondsLeft)}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-md bg-muted/60 p-3 text-left text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Số tiền</p>
              <p className="font-semibold">{formatMoney(link.amount)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Mã giao dịch</p>
              <p className="font-mono text-xs font-semibold">{link.orderCode}</p>
            </div>
          </div>
          {link.checkoutUrl && (
            <a
              href={link.checkoutUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Mở trang thanh toán <ExternalLink className="size-4" />
            </a>
          )}
          {lastError && <p className="mt-3 text-xs text-destructive">{lastError}</p>}
        </div>
      )}

      {state === 'PAID' && (
        <div className="py-7 text-center">
          <CheckCircle2 className="mx-auto size-14 text-emerald-600" />
          <h3 className="mt-3 text-lg font-semibold">Thanh toán thành công</h3>
          <p className="mt-1 text-sm text-muted-foreground">Hóa đơn đã được cập nhật và PDF đã được mở.</p>
          <button
            type="button"
            onClick={() => void openInvoicePdf(invoice.invoiceId, invoice.invoiceNo)}
            className="mt-5 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Mở lại PDF
          </button>
        </div>
      )}

      {(state === 'EXPIRED' || state === 'ERROR') && (
        <div className="py-7 text-center">
          <TriangleAlert className="mx-auto size-12 text-amber-600" />
          <h3 className="mt-3 text-lg font-semibold">{state === 'EXPIRED' ? 'Mã thanh toán đã hết hạn' : 'Không thể tiếp tục đối soát'}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {lastError || 'Bạn có thể tạo mã mới để tiếp tục thanh toán.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLink(null)
              setQrDataUrl('')
              setState('READY')
              setLastError('')
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <RefreshCw className="size-4" /> Tạo mã mới
          </button>
        </div>
      )}

      <div className="mt-5 flex justify-end border-t pt-4">
        <button type="button" onClick={onClose} className="rounded-md border px-4 py-2 text-sm hover:bg-muted">Đóng</button>
      </div>
    </Modal>
  )
}

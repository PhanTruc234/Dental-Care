import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, RefreshCw, ShieldCheck } from 'lucide-react'
import QRCode from 'qrcode'
import { useAttendanceQr } from '../hooks/useAttendanceQr'

const formatCountdown = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function AttendanceQrPanel() {
  const qr = useAttendanceQr(true)
  const {
    data,
    isError,
    isFetching,
    isLoading,
    refetch,
  } = qr
  const [imageUrl, setImageUrl] = useState('')
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const remaining = useMemo(
    () => Math.max(0, Math.ceil((new Date(data?.expiresAt ?? 0).getTime() - now) / 1000)),
    [data?.expiresAt, now],
  )

  useEffect(() => {
    if (remaining === 0 && data && !isFetching) void refetch()
  }, [data, isFetching, refetch, remaining])

  useEffect(() => {
    let active = true
    if (!data?.token) {
      setImageUrl('')
      return
    }
    QRCode.toDataURL(data.token, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#111827', light: '#FFFFFF' },
    }).then((url) => {
      if (active) setImageUrl(url)
    })
    return () => {
      active = false
    }
  }, [data?.token])

  return (
    <section className="border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Mã QR chấm công</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Tự làm mới sau mỗi 15 phút</p>
        </div>
        <button
          type="button"
          title="Tạo mã QR mới"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="grid size-9 place-items-center rounded-md border hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="mt-4 grid min-h-72 place-items-center">
        {isError ? (
          <p className="text-sm text-destructive">Không tạo được mã QR.</p>
        ) : isLoading || isFetching || !imageUrl ? (
          <LoaderCircle className="size-7 animate-spin text-muted-foreground" />
        ) : (
          <img src={imageUrl} alt="Mã QR chấm công" className="aspect-square w-full max-w-72" />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <ShieldCheck className="size-4" />
        </span>
        <span className={remaining <= 60 ? 'font-semibold text-amber-600' : 'font-semibold'}>
          {formatCountdown(remaining)}
        </span>
      </div>
    </section>
  )
}

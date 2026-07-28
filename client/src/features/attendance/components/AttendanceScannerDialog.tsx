import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, CheckCircle2, LoaderCircle, RefreshCw, TriangleAlert } from 'lucide-react'
import type { Html5Qrcode as Html5QrcodeInstance } from 'html5-qrcode'
import { Modal } from '@/shared/components/Modal'
import { formatDateTime } from '@/lib/formatDate'
import { useCheckAttendance } from '../hooks/useAttendance'
import type { CheckAttendanceResult } from '../types'

const READER_ID = 'attendance-qr-reader'

export function AttendanceScannerDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const scannerRef = useRef<Html5QrcodeInstance | null>(null)
  const scanLockedRef = useRef(false)
  const check = useCheckAttendance()
  const checkRef = useRef(check.mutate)
  const [cameraState, setCameraState] = useState<'STARTING' | 'READY' | 'ERROR'>('STARTING')
  const [result, setResult] = useState<CheckAttendanceResult | null>(null)
  const [error, setError] = useState('')
  const [restartKey, setRestartKey] = useState(0)

  useEffect(() => {
    checkRef.current = check.mutate
  }, [check.mutate])

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current
    scannerRef.current = null
    if (!scanner) return
    try {
      if (scanner.isScanning) await scanner.stop()
    } catch {
      // Camera may already be released by the browser.
    }
    try {
      scanner.clear()
    } catch {
      // Reader DOM may already be unmounted.
    }
  }, [])

  useEffect(() => {
    if (!open || result) return
    let disposed = false
    scanLockedRef.current = false
    setCameraState('STARTING')
    setError('')

    const start = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode')
        if (disposed) return
        const scanner = new Html5Qrcode(READER_ID)
        scannerRef.current = scanner
        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: (width, height) => {
              const size = Math.min(width, height, 260)
              return { width: size, height: size }
            },
            aspectRatio: 1,
          },
          (decodedText) => {
            if (scanLockedRef.current || disposed) return
            scanLockedRef.current = true
            if (scanner.isScanning) scanner.pause(true)
            checkRef.current(decodedText, {
              onSuccess: async (data) => {
                await stopScanner()
                if (!disposed) setResult(data)
              },
              onError: async (apiError) => {
                await stopScanner()
                if (disposed) return
                setError(apiError.message ?? 'Không thể chấm công bằng mã QR này')
                setCameraState('ERROR')
              },
            })
          },
          () => undefined,
        )
        if (disposed) {
          await stopScanner()
          return
        }
        setCameraState('READY')
      } catch {
        await stopScanner()
        if (!disposed) {
          setCameraState('ERROR')
          setError('Không mở được camera. Vui lòng cấp quyền camera cho trình duyệt.')
        }
      }
    }

    void start()
    return () => {
      disposed = true
      void stopScanner()
    }
  }, [open, restartKey, result, stopScanner])

  useEffect(() => {
    if (!open) {
      setResult(null)
      setError('')
      setRestartKey(0)
    }
  }, [open])

  const retry = () => {
    setResult(null)
    setError('')
    setRestartKey((value) => value + 1)
  }

  const close = () => {
    void stopScanner()
    onClose()
  }

  const actionTitle = result?.action === 'CHECK_OUT'
    ? 'Check-out thành công'
    : result?.action === 'ALREADY_CHECKED_IN'
      ? 'Bạn đã check-in'
      : 'Check-in thành công'

  return (
    <Modal open={open} onClose={close} title="Quét QR chấm công" maxWidth="max-w-lg">
      {result ? (
        <div className="py-5 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-9" />
          </span>
          <h3 className="mt-4 text-lg font-semibold">{actionTitle}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.attendance.staffName} · {result.attendance.employeeCode}
          </p>
          {result.message && <p className="mt-2 text-sm">{result.message}</p>}
          <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-3 border-y py-3 text-sm">
            <div>
              <div className="text-muted-foreground">Check-in</div>
              <div className="mt-0.5 font-medium">
                {result.attendance.checkIn ? formatDateTime(result.attendance.checkIn) : '—'}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">Check-out</div>
              <div className="mt-0.5 font-medium">
                {result.attendance.checkOut ? formatDateTime(result.attendance.checkOut) : '—'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="mt-5 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
          >
            Hoàn tất
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-md bg-black">
            <div
              id={READER_ID}
              className="size-full [&_video]:size-full [&_video]:object-cover"
            />
            {cameraState === 'STARTING' && (
              <div className="absolute inset-0 grid place-items-center bg-black text-white">
                <div className="text-center">
                  <LoaderCircle className="mx-auto size-7 animate-spin" />
                  <p className="mt-2 text-sm">Đang mở camera...</p>
                </div>
              </div>
            )}
            {cameraState === 'READY' && (
              <span className="pointer-events-none absolute inset-8 rounded-md border-2 border-white/80" />
            )}
            {cameraState === 'ERROR' && (
              <div className="absolute inset-0 grid place-items-center bg-background p-6 text-center">
                <div>
                  <TriangleAlert className="mx-auto size-8 text-amber-500" />
                  <p className="mt-3 text-sm">{error}</p>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-4 inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
                  >
                    <RefreshCw className="size-4" /> Thử lại
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Camera className="size-4" />
            Camera sau đang được sử dụng
          </div>
        </div>
      )}
    </Modal>
  )
}

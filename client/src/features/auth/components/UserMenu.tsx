import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, LayoutDashboard, LogIn, LogOut, ScanQrCode } from 'lucide-react'
import { AttendanceScannerDialog } from '@/features/attendance/components/AttendanceScannerDialog'
import { isStaff, ROLE_LABELS } from '@/shared/constants/roles'
import { useAuthStore } from '../store/auth.store'
import { useLogout } from '../hooks/useLogout'
import { useProfile } from '../hooks/useProfile'

export function UserMenu() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const { data: me } = useProfile()
  const [open, setOpen] = useState(false)
  const [scannerOpen, setScannerOpen] = useState(false)

  if (!user) {
    return (
      <Link
        to="/login"
        title="Đăng nhập"
        className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 sm:px-4"
      >
        <LogIn className="size-4" />
        <span className="hidden sm:inline">Đăng nhập</span>
      </Link>
    )
  }

  const name = me?.profile?.fullName ?? user.name ?? user.email

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-sm transition hover:bg-muted sm:gap-2 sm:px-2"
        >
          <span className="grid size-8 place-items-center rounded-full bg-primary/10 font-semibold text-primary">
            {name.charAt(0).toUpperCase()}
          </span>
          <span className="hidden max-w-40 truncate font-medium sm:block">{name}</span>
          <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
        </button>

        {open && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-10 cursor-default"
              aria-label="Đóng menu"
              onClick={() => setOpen(false)}
            />
            <div
              role="menu"
              className="absolute right-0 z-20 mt-2 w-[min(15rem,calc(100vw-2rem))] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg"
            >
              <div className="border-b px-4 py-3">
                <div className="truncate text-sm font-medium">{name}</div>
                <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                <div className="mt-0.5 text-xs text-primary">{ROLE_LABELS[user.role]}</div>
              </div>
              <div className="p-1">
                {isStaff(user.role) && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        setScannerOpen(true)
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition hover:bg-muted"
                    >
                      <ScanQrCode className="size-4" /> Quét QR chấm công
                    </button>
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition hover:bg-muted"
                    >
                      <LayoutDashboard className="size-4" /> Vào trang quản trị
                    </Link>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    logout.mutate()
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive transition hover:bg-muted"
                >
                  <LogOut className="size-4" /> Đăng xuất
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      {isStaff(user.role) && (
        <AttendanceScannerDialog
          open={scannerOpen}
          onClose={() => setScannerOpen(false)}
        />
      )}
    </>
  )
}

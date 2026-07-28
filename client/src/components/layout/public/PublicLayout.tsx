import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { CalendarDays, Menu, X } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { UserMenu } from '@/features/auth'

const NAV = [
  { label: 'Trang chủ', href: '#top' },
  { label: 'Dịch vụ', href: '#services' },
  { label: 'Vì sao chọn chúng tôi', href: '#about' },
  { label: 'Đặt lịch', href: '#booking' },
  { label: 'Liên hệ', href: '#contact' },
]

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="size-9 sm:size-10" />
            <span className="leading-tight">
              <span className="block text-base font-bold text-primary sm:text-lg">DentalCare</span>
              <span className="hidden text-[11px] text-muted-foreground sm:block">
                Nụ cười khoẻ đẹp mỗi ngày
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium xl:flex">
            {NAV.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className={index === 0 ? 'text-primary' : 'text-foreground/80 hover:text-primary'}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <UserMenu />
            <a
              href="#booking"
              title="Đặt lịch ngay"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 sm:px-4"
            >
              <CalendarDays className="size-4" />
              <span className="hidden sm:inline">Đặt lịch ngay</span>
            </a>
            <button
              type="button"
              title={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
              className="grid size-9 place-items-center rounded-md border xl:hidden"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="border-t bg-background px-4 py-2 xl:hidden">
            <div className="mx-auto grid max-w-7xl sm:grid-cols-2">
              {NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer id="contact" className="border-t bg-muted/30">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <Logo className="h-8 w-8" />
              <span className="text-lg font-bold text-primary">DentalCare</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Chăm sóc răng miệng toàn diện với đội ngũ bác sĩ chuyên môn cao.
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Dịch vụ</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Khám & Tư vấn</li>
              <li>Cấy ghép Implant</li>
              <li>Niềng răng</li>
              <li>Tẩy trắng răng</li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Liên hệ</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Hotline: 1900 1234</li>
              <li>123 Đường ABC, Q.1, TP.HCM</li>
              <li>info@dentalcare.vn</li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold">Nội bộ</h4>
            <Link to="/login" className="text-sm text-primary hover:underline">
              Đăng nhập quản trị →
            </Link>
          </div>
        </div>
        <div className="border-t py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} DentalCare — Nụ cười khoẻ đẹp mỗi ngày
        </div>
      </footer>
    </div>
  )
}

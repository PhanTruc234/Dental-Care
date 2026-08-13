import { Link, NavLink, Outlet } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { NAV_ITEMS, ROLE_LABELS } from '@/shared/constants/roles'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/common/Logo'

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  if (!user) return null
  const items = NAV_ITEMS.filter((it) => it.roles.includes(user.role))

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="flex w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
        <Link to="/" className="flex items-center gap-2 m-2">
          <Logo className="size-9 sm:size-10" />
          <span className="leading-tight">
            <span className="block text-base font-bold text-primary sm:text-lg">DentalCare</span>
          </span>
        </Link>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {items.map((it) => {
            const Icon = it.icon
            return (
              <NavLink
                key={it.path}
                to={it.path}
                end={it.path === '/admin'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                      : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )
                }
              >
                <Icon className="size-4" />
                {it.label}
              </NavLink>
            )
          })}
        </nav>
        <div className="border-t p-3">
          <div className="px-2 py-1">
            <div className="truncate text-sm font-medium">{user.name ?? user.email}</div>
            <div className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</div>
          </div>
          <button
            onClick={() => logout.mutate()}
            className="mt-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center border-b bg-background px-6 font-semibold">
          Hệ thống quản lý phòng khám
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

import { useAuthStore } from '@/features/auth/store/auth.store'
import { ROLE_LABELS } from '@/shared/constants/roles'

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Tổng quan</h1>
        <p className="text-sm text-muted-foreground">
          Xin chào {user?.email} — {user ? ROLE_LABELS[user.role] : ''}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {['Doanh thu hôm nay', 'Lịch hẹn hôm nay', 'Bệnh nhân mới', 'Tỷ lệ vắng hẹn'].map((t) => (
          <div key={t} className="rounded-xl border bg-card p-5">
            <div className="text-sm text-muted-foreground">{t}</div>
            <div className="mt-2 text-2xl font-bold">—</div>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        (Khung dashboard — số liệu sẽ nối API ở bước sau.)
      </p>
    </div>
  )
}

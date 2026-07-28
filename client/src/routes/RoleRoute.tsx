import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { Role } from '@/shared/constants/roles'
export default function RoleRoute({ allow }: { allow: Role[] }) {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to="/admin" replace />
  return <Outlet />
}

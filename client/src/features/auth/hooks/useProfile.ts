import { useQuery } from '@tanstack/react-query'
import { meApi } from '../api/auth.api'
import { authKeys } from '../api/auth.keys'
import { useAuthStore } from '../store/auth.store'

// Lấy hồ sơ hiện tại (dùng khi cần đồng bộ lại role/profile từ server)
export const useProfile = () => {
  const user = useAuthStore((s) => s.user)
  return useQuery({
    queryKey: authKeys.me,
    queryFn: meApi,
    enabled: !!user,
    staleTime: 5 * 60_000,
  })
}

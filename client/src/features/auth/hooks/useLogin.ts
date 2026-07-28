import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { loginApi, meApi } from '../api/auth.api'
import { useAuthStore } from '../store/auth.store'
import type { LoginPayload } from '../types'

export const useLogin = () => {
  const setUser = useAuthStore((s) => s.setUser)
  const navigate = useNavigate()
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      await loginApi(payload)
      return meApi()
    },
    onSuccess: (me) => {
      setUser({ id: me.id, email: me.email, role: me.role, name: me.profile?.fullName })
      toast.success('Đăng nhập thành công')
      navigate('/', { replace: true })
    },
    onError: (e: { message?: string }) => toast.error(e?.message ?? 'Đăng nhập thất bại'),
  })
}

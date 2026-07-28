import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { googleApi, meApi } from '../api/auth.api'
import { useAuthStore } from '../store/auth.store'

export const useGoogleAuth = () => {
  const setUser = useAuthStore((s) => s.setUser)
  const navigate = useNavigate()
  return useMutation({
    mutationFn: async (idToken: string) => {
      await googleApi(idToken)
      return meApi()
    },
    onSuccess: (me) => {
      setUser({ id: me.id, email: me.email, role: me.role, name: me.profile?.fullName })
      toast.success('Đăng nhập Google thành công')
      navigate('/', { replace: true })
    },
    onError: (e: { message?: string }) => toast.error(e?.message ?? 'Đăng nhập Google thất bại'),
  })
}

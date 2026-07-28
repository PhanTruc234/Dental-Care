import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { registerApi } from '../api/auth.api'
import type { RegisterPayload } from '../types'

export const useRegister = () => {
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerApi(payload),
    onSuccess: () => {
      toast.success('Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.')
      navigate('/login', { replace: true })
    },
    onError: (e: { message?: string }) => toast.error(e?.message ?? 'Đăng ký thất bại'),
  })
}

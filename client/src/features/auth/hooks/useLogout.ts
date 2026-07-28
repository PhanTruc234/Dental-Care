import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { logoutApi } from '../api/auth.api'
import { useAuthStore } from '../store/auth.store'

export const useLogout = () => {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => logoutApi(),
    onSettled: () => {
      logout()
      navigate('/login')
    },
  })
}

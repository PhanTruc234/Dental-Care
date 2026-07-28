import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/features/auth/store/auth.store'

const BASE = import.meta.env.VITE_API_URL ?? '/api/v1'

export const axiosClient = axios.create({
  baseURL: BASE,
  withCredentials: true, // gửi cookie accessToken/refreshToken
  headers: { 'Content-Type': 'application/json' },
})

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

// Không thử refresh cho chính các endpoint auth (tránh vòng lặp)
const NO_REFRESH = ['/auth/login', '/auth/google', '/auth/register', '/auth/refresh-token']

let refreshing = false
let waiters: Array<() => void> = []

const forceLogout = () => {
  useAuthStore.getState().logout()
  if (!window.location.pathname.startsWith('/login')) {
    window.location.href = '/login'
  }
}

axiosClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined
    const status = error.response?.status
    const url = original?.url ?? ''

    // 401 -> thử refresh 1 lần rồi lặp lại request gốc (single-flight)
    if (status === 401 && original && !original._retry && !NO_REFRESH.some((u) => url.includes(u))) {
      original._retry = true

      if (refreshing) {
        // đang refresh: xếp hàng chờ, xong thì thử lại
        await new Promise<void>((resolve) => waiters.push(resolve))
        return axiosClient(original)
      }

      refreshing = true
      try {
        await axios.post(`${BASE}/auth/refresh-token`, {}, { withCredentials: true })
        waiters.forEach((w) => w())
        waiters = []
        return axiosClient(original)
      } catch (e) {
        waiters = []
        forceLogout()
        return Promise.reject(e)
      } finally {
        refreshing = false
      }
    }

    return Promise.reject(error.response?.data ?? error)
  },
)

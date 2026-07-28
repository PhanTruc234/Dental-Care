import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type { LoginPayload, LoginResult, Me, RegisterPayload } from '../types'

type RegisteredUser = { id: string; fullName: string; email: string; role: string; emailVerified: boolean }

export const loginApi = (payload: LoginPayload) =>
  axiosClient.post<Envelope<LoginResult>>(ENDPOINTS.AUTH.LOGIN, payload).then((r) => r.data.data)

export const googleApi = (idToken: string) =>
  axiosClient.post<Envelope<LoginResult>>(ENDPOINTS.AUTH.GOOGLE, { idToken }).then((r) => r.data.data)

export const registerApi = (payload: RegisterPayload) =>
  axiosClient.post<Envelope<RegisteredUser>>(ENDPOINTS.AUTH.REGISTER, payload).then((r) => r.data.data)

export const logoutApi = () =>
  axiosClient.post<Envelope<null>>(ENDPOINTS.AUTH.LOGOUT).then((r) => r.data.data)

export const meApi = () =>
  axiosClient.get<Envelope<Me>>(ENDPOINTS.AUTH.ME).then((r) => r.data.data)

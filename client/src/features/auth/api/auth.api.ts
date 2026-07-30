import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type { LoginPayload, LoginResult, Me, RegisteredUser, RegisterPayload } from '../types'

export const loginApi = async (payload: LoginPayload) => {
  const res = await axiosClient.post<Envelope<LoginResult>>(ENDPOINTS.AUTH.LOGIN, payload,);
  return res.data.data;
};

export const googleApi = async (idToken: string) => {
  const res = await axiosClient.post<Envelope<LoginResult>>(ENDPOINTS.AUTH.GOOGLE, { idToken },);
  return res.data.data;
};

export const registerApi = async (payload: RegisterPayload) => {
  const res = await axiosClient.post<Envelope<RegisteredUser>>(ENDPOINTS.AUTH.REGISTER, payload,);
  return res.data.data;
};

export const logoutApi = async () => {
  const res = await axiosClient.post<Envelope<null>>(ENDPOINTS.AUTH.LOGOUT,);
  return res.data.data;
};

export const meApi = async () => {
  const res = await axiosClient.get<Envelope<Me>>(ENDPOINTS.AUTH.ME,);
  return res.data.data;
};

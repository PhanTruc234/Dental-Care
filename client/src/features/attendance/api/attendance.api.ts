import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type {
  AttendanceItem,
  AttendanceListParams,
  AttendanceQrToken,
  CheckAttendanceResult,
  MyAttendanceParams,
  TodayAttendanceShift,
} from '../types'

export const createAttendanceQrToken = async () => {
  const response = await axiosClient.post<Envelope<AttendanceQrToken>>(
    `${ENDPOINTS.ATTENDANCE}/qr-token`,
  )
  return response.data.data
}

export const checkAttendance = async (token: string) => {
  const response = await axiosClient.post<Envelope<CheckAttendanceResult>>(
    `${ENDPOINTS.ATTENDANCE}/check`,
    { token },
  )
  return {
    ...response.data.data,
    message: response.data.message,
  }
}

export const getMyTodayAttendance = async () => {
  const response = await axiosClient.get<Envelope<TodayAttendanceShift[]>>(
    `${ENDPOINTS.ATTENDANCE}/me/today`,
  )
  return response.data.data
}

export const listMyAttendance = async (params: MyAttendanceParams) => {
  const response = await axiosClient.get<Envelope<Paged<AttendanceItem>>>(
    `${ENDPOINTS.ATTENDANCE}/me`,
    { params },
  )
  return response.data.data
}

export const listAttendance = async (params: AttendanceListParams) => {
  const response = await axiosClient.get<Envelope<Paged<AttendanceItem>>>(
    ENDPOINTS.ATTENDANCE,
    { params },
  )
  return response.data.data
}

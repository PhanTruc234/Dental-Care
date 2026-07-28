import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type { AppointmentItem, ListAppointmentsParams, SlotItem } from '../types'

const BASE = ENDPOINTS.APPOINTMENTS

export const listAppointments = async (params: ListAppointmentsParams) => {
  const res = await axiosClient.get<Envelope<Paged<AppointmentItem>>>(BASE, { params })
  return res.data.data
}

export const getAppointment = async (id: string) => {
  const res = await axiosClient.get<Envelope<AppointmentItem>>(`${BASE}/${id}`)
  return res.data.data
}
export const confirmAppointment = async (id: string) => {
  const res = await axiosClient.post<Envelope<AppointmentItem>>(`${BASE}/${id}/confirm`)
  return res.data.data
}

export const checkInAppointment = async (id: string) => {
  const res = await axiosClient.post<Envelope<AppointmentItem>>(`${BASE}/${id}/check-in`)
  return res.data.data
}

export const completeAppointment = async (id: string) => {
  const res = await axiosClient.post<Envelope<AppointmentItem>>(`${BASE}/${id}/complete`)
  return res.data.data
}

export const noShowAppointment = async (id: string) => {
  const res = await axiosClient.post<Envelope<AppointmentItem>>(`${BASE}/${id}/no-show`)
  return res.data.data
}


export const cancelAppointment = async (id: string, cancelReason: string) => {
  const res = await axiosClient.post<Envelope<AppointmentItem>>(`${BASE}/${id}/cancel`, { cancelReason })
  return res.data.data
}

export const rescheduleAppointment = async (id: string, body: { scheduleId: string; scheduledAt: string }) => {
  const res = await axiosClient.patch<Envelope<AppointmentItem>>(`${BASE}/${id}/reschedule`, body)
  return res.data.data
}

export const getAvailableSlots = async (dentistId: string, date: string, duration: number) => {
  const res = await axiosClient.get<Envelope<SlotItem[]>>(`${BASE}/available-slots`, {
    params: { dentistId, date, duration },
  })
  return res.data.data
}

import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type { BookableDentist, BookingResult, GuestBookingPayload, Slot } from '../types'

export const getDentists = async () => {
  const res = await axiosClient.get<Envelope<BookableDentist[]>>(ENDPOINTS.PUBLIC.DENTISTS)
  return res.data.data
}

export const getSlots = async (dentistId: string, date: string) => {
  const res = await axiosClient.get<Envelope<Slot[]>>(ENDPOINTS.PUBLIC.SLOTS(dentistId), {
    params: { date },
  })
  return res.data.data
}

export const createBooking = async (body: GuestBookingPayload) => {
  const res = await axiosClient.post<Envelope<BookingResult>>(ENDPOINTS.PUBLIC.APPOINTMENTS, body)
  return res.data.data
}

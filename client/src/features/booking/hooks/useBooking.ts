import { useMutation, useQuery } from '@tanstack/react-query'
import { createBooking, getDentists, getSlots } from '../api/booking.api'
import type { BookingResult, GuestBookingPayload } from '../types'

export const useDentists = () =>
  useQuery({ queryKey: ['public', 'dentists'], queryFn: getDentists, staleTime: 5 * 60_000 })

export const useSlots = (dentistId: string, date: string) =>
  useQuery({
    queryKey: ['public', 'slots', dentistId, date],
    queryFn: () => getSlots(dentistId, date),
    enabled: !!dentistId && !!date,
  })

export const useCreateBooking = () =>
  useMutation<BookingResult, { message?: string }, GuestBookingPayload>({
    mutationFn: (body) => createBooking(body),
  })

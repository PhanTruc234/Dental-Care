import { useMutation } from '@tanstack/react-query'
import { createBooking } from '../api/booking.api'
import type { BookingResult, GuestBookingPayload } from '../types'

export const useCreateBooking = () =>
  useMutation<BookingResult, { message?: string }, GuestBookingPayload>({
    mutationFn: createBooking,
  })

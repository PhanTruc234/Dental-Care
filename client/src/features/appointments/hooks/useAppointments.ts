import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getAvailableSlots, listAppointments } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { ListAppointmentsParams } from '../types'

export const useAppointments = (params: ListAppointmentsParams, enabled = true) =>
  useQuery({
    queryKey: appointmentKeys.list(params),
    queryFn: () => listAppointments(params),
    enabled: enabled && !!params.from && !!params.to,
    placeholderData: keepPreviousData,
  })

export const useAvailableSlots = (dentistId: string, date: string, duration: number) =>
  useQuery({
    queryKey: ['appointments', 'slots', dentistId, date, duration],
    queryFn: () => getAvailableSlots(dentistId, date, duration),
    enabled: !!dentistId && !!date,
  })

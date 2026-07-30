import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listAppointments } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { ListAppointmentsParams } from '../types'

export const useAppointments = (params: ListAppointmentsParams, enabled = true) =>
  useQuery({
    queryKey: appointmentKeys.list(params),
    queryFn: () => listAppointments(params),
    enabled: enabled && !!params.from && !!params.to,
    placeholderData: keepPreviousData,
  })

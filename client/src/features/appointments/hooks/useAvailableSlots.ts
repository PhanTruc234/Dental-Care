import { useQuery } from '@tanstack/react-query'
import { getAvailableSlots } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'

export const useAvailableSlots = (dentistId: string, date: string, duration: number) =>
  useQuery({
    queryKey: appointmentKeys.slots(dentistId, date, duration),
    queryFn: () => getAvailableSlots(dentistId, date, duration),
    enabled: !!dentistId && !!date,
  })

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { noShowAppointment } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

export const useNoShowAppointment = () => {
  const queryClient = useQueryClient()

  return useMutation<AppointmentItem, ApptError, string>({
    mutationFn: noShowAppointment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
  })
}

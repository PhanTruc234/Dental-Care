import { useMutation, useQueryClient } from '@tanstack/react-query'
import { completeAppointment } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

export const useCompleteAppointment = () => {
  const queryClient = useQueryClient()

  return useMutation<AppointmentItem, ApptError, string>({
    mutationFn: completeAppointment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
  })
}

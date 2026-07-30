import { useMutation, useQueryClient } from '@tanstack/react-query'
import { confirmAppointment } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

export const useConfirmAppointment = () => {
  const queryClient = useQueryClient()

  return useMutation<AppointmentItem, ApptError, string>({
    mutationFn: confirmAppointment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
  })
}

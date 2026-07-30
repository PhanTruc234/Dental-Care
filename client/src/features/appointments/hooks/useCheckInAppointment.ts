import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checkInAppointment } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

export const useCheckInAppointment = () => {
  const queryClient = useQueryClient()

  return useMutation<AppointmentItem, ApptError, string>({
    mutationFn: checkInAppointment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
  })
}

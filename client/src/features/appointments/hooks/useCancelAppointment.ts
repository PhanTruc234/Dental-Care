import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelAppointment } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

export const useCancelAppointment = () => {
  const queryClient = useQueryClient()

  return useMutation<AppointmentItem, ApptError, { id: string; cancelReason: string }>({
    mutationFn: ({ id, cancelReason }) => cancelAppointment(id, cancelReason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
  })
}

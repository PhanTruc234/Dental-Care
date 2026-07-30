import { useMutation, useQueryClient } from '@tanstack/react-query'
import { rescheduleAppointment } from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

export const useRescheduleAppointment = () => {
  const queryClient = useQueryClient()

  return useMutation<
    AppointmentItem,
    ApptError,
    { id: string; scheduleId: string; scheduledAt: string }
  >({
    mutationFn: ({ id, scheduleId, scheduledAt }) =>
      rescheduleAppointment(id, { scheduleId, scheduledAt }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all }),
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  cancelAppointment,
  checkInAppointment,
  completeAppointment,
  confirmAppointment,
  noShowAppointment,
  rescheduleAppointment,
} from '../api/appointment.api'
import { appointmentKeys } from '../api/appointment.keys'
import type { AppointmentItem, ApptError } from '../types'

const useInvalidate = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: appointmentKeys.all })
}

export const useConfirmAppointment = () => {
  const invalidate = useInvalidate()
  return useMutation<AppointmentItem, ApptError, string>({ mutationFn: confirmAppointment, onSuccess: invalidate })
}
export const useCheckInAppointment = () => {
  const invalidate = useInvalidate()
  return useMutation<AppointmentItem, ApptError, string>({ mutationFn: checkInAppointment, onSuccess: invalidate })
}
export const useCompleteAppointment = () => {
  const invalidate = useInvalidate()
  return useMutation<AppointmentItem, ApptError, string>({ mutationFn: completeAppointment, onSuccess: invalidate })
}
export const useNoShowAppointment = () => {
  const invalidate = useInvalidate()
  return useMutation<AppointmentItem, ApptError, string>({ mutationFn: noShowAppointment, onSuccess: invalidate })
}
export const useCancelAppointment = () => {
  const invalidate = useInvalidate()
  return useMutation<AppointmentItem, ApptError, { id: string; cancelReason: string }>({
    mutationFn: ({ id, cancelReason }) => cancelAppointment(id, cancelReason),
    onSuccess: invalidate,
  })
}
export const useRescheduleAppointment = () => {
  const invalidate = useInvalidate()
  return useMutation<AppointmentItem, ApptError, { id: string; scheduleId: string; scheduledAt: string }>({
    mutationFn: ({ id, scheduleId, scheduledAt }) => rescheduleAppointment(id, { scheduleId, scheduledAt }),
    onSuccess: invalidate,
  })
}

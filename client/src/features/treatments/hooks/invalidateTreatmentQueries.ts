import type { QueryClient } from '@tanstack/react-query'
import { appointmentKeys } from '@/features/appointments/api/appointment.keys'
import { treatmentKeys } from '../api/treatment.keys'

export const invalidateTreatmentQueries = (
  queryClient: QueryClient,
  treatmentRecordId?: string,
  includeAppointments = false,
) => {
  queryClient.invalidateQueries({ queryKey: treatmentKeys.all })

  if (treatmentRecordId) {
    queryClient.invalidateQueries({
      queryKey: treatmentKeys.detail(treatmentRecordId),
    })
  }

  if (includeAppointments) {
    queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
  }
}

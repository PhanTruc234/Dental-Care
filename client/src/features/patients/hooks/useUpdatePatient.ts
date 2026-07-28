import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePatient } from '../api/patient.api'
import { patientKeys } from '../api/patient.keys'
import type { ApiError, PatientDetail, UpdatePatientPayload } from '../types'

export const useUpdatePatient = (id: string) => {
  const qc = useQueryClient()
  return useMutation<PatientDetail, ApiError, UpdatePatientPayload>({
    mutationFn: (body) => updatePatient(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: patientKeys.all })
      qc.invalidateQueries({ queryKey: patientKeys.detail(id) })
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPatient } from '../api/patient.api'
import { patientKeys } from '../api/patient.keys'
import type { ApiError, CreatePatientPayload, PatientDetail } from '../types'

export const useCreatePatient = () => {
  const qc = useQueryClient()
  return useMutation<PatientDetail, ApiError, CreatePatientPayload>({
    mutationFn: (body) => createPatient(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: patientKeys.all }),
  })
}

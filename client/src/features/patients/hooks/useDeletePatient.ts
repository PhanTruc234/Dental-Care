import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deletePatient } from '../api/patient.api'
import { patientKeys } from '../api/patient.keys'
import type { ApiError } from '../types'

export const useDeletePatient = () => {
  const qc = useQueryClient()
  return useMutation<null, ApiError, string>({
    mutationFn: (id) => deletePatient(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: patientKeys.all }),
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { removePrescription } from '../api/treatment.api'
import type { RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useRemovePrescription = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, string>({
    mutationFn: (prescriptionId) => removePrescription(id, prescriptionId),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

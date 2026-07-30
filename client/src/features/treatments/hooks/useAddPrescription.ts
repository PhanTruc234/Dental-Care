import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addPrescription } from '../api/treatment.api'
import type { AddPrescriptionPayload, RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useAddPrescription = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, AddPrescriptionPayload>({
    mutationFn: (body) => addPrescription(id, body),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

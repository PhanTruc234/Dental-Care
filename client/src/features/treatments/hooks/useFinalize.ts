import { useMutation, useQueryClient } from '@tanstack/react-query'
import { finalizeRecord } from '../api/treatment.api'
import type { RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useFinalize = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, void>({
    mutationFn: () => finalizeRecord(id),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

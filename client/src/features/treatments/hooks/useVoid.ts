import { useMutation, useQueryClient } from '@tanstack/react-query'
import { voidRecord } from '../api/treatment.api'
import type { RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useVoid = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, string>({
    mutationFn: (reason) => voidRecord(id, reason),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { removeItem } from '../api/treatment.api'
import type { RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useRemoveItem = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, string>({
    mutationFn: (itemId) => removeItem(id, itemId),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

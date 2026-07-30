import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addItem } from '../api/treatment.api'
import type { AddItemPayload, RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useAddItem = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, AddItemPayload>({
    mutationFn: (body) => addItem(id, body),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

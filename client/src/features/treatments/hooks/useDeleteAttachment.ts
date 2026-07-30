import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteAttachment } from '../api/treatment.api'
import type { TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useDeleteAttachment = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<null, TxError, string>({
    mutationFn: deleteAttachment,
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

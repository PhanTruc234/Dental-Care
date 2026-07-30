import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploadAttachment } from '../api/treatment.api'
import type { AttachmentType, TAttachment, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useUploadAttachment = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<TAttachment, TxError, { file: File; type: AttachmentType }>({
    mutationFn: ({ file, type }) => uploadAttachment(id, file, type),
    onSuccess: () => invalidateTreatmentQueries(queryClient, id),
  })
}

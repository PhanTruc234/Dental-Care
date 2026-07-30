import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createRecord } from '../api/treatment.api'
import type { CreateRecordPayload, RecordDetail, TxError } from '../types'
import { invalidateTreatmentQueries } from './invalidateTreatmentQueries'

export const useCreateRecord = () => {
  const queryClient = useQueryClient()

  return useMutation<RecordDetail, TxError, CreateRecordPayload>({
    mutationFn: createRecord,
    onSuccess: () => invalidateTreatmentQueries(queryClient, undefined, true),
  })
}

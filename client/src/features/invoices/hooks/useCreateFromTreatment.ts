import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createFromTreatment } from '../api/invoice.api'
import type { CreateFromTreatmentPayload, InvoiceDetail, InvoiceError } from '../types'
import { invalidateInvoiceQueries } from './invalidateInvoiceQueries'

export const useCreateFromTreatment = () => {
  const queryClient = useQueryClient()

  return useMutation<InvoiceDetail, InvoiceError, CreateFromTreatmentPayload>({
    mutationFn: createFromTreatment,
    onSuccess: () => invalidateInvoiceQueries(queryClient),
  })
}

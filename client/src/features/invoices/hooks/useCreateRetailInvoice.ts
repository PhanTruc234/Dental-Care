import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createRetailInvoice } from '../api/invoice.api'
import type { CreateRetailPayload, InvoiceDetail, InvoiceError } from '../types'
import { invalidateInvoiceQueries } from './invalidateInvoiceQueries'

export const useCreateRetailInvoice = () => {
  const queryClient = useQueryClient()

  return useMutation<InvoiceDetail, InvoiceError, CreateRetailPayload>({
    mutationFn: createRetailInvoice,
    onSuccess: () => invalidateInvoiceQueries(queryClient),
  })
}

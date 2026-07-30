import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelInvoice } from '../api/invoice.api'
import type { InvoiceDetail, InvoiceError } from '../types'
import { invalidateInvoiceQueries } from './invalidateInvoiceQueries'

export const useCancelInvoice = (invoiceId: string) => {
  const queryClient = useQueryClient()

  return useMutation<InvoiceDetail, InvoiceError, string>({
    mutationFn: (reason) => cancelInvoice(invoiceId, reason),
    onSuccess: (invoice) => invalidateInvoiceQueries(queryClient, invoiceId, invoice),
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { recordPayment } from '../api/invoice.api'
import type { InvoiceDetail, InvoiceError, RecordPaymentPayload } from '../types'
import { invalidateInvoiceQueries } from './invalidateInvoiceQueries'

export const useRecordInvoicePayment = (invoiceId: string) => {
  const queryClient = useQueryClient()

  return useMutation<InvoiceDetail, InvoiceError, RecordPaymentPayload>({
    mutationFn: (body) => recordPayment(invoiceId, body),
    onSuccess: (invoice) => invalidateInvoiceQueries(queryClient, invoiceId, invoice),
  })
}

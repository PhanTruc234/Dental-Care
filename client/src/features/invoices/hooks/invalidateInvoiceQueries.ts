import type { QueryClient } from '@tanstack/react-query'
import { invoiceKeys } from '../api/invoice.keys'
import type { InvoiceDetail } from '../types'

export const invalidateInvoiceQueries = (
  queryClient: QueryClient,
  invoiceId?: string,
  invoice?: InvoiceDetail,
) => {
  queryClient.invalidateQueries({ queryKey: invoiceKeys.all })

  if (!invoiceId) return

  if (invoice) {
    queryClient.setQueryData(invoiceKeys.detail(invoiceId), invoice)
    return
  }

  queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(invoiceId) })
}

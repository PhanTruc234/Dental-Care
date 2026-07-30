import { useQuery } from '@tanstack/react-query'
import { getInvoice } from '../api/invoice.api'
import { invoiceKeys } from '../api/invoice.keys'

export const useInvoice = (invoiceId: string) =>
  useQuery({
    queryKey: invoiceKeys.detail(invoiceId),
    queryFn: () => getInvoice(invoiceId),
    enabled: !!invoiceId,
  })

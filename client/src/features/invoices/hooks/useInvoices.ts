import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listInvoices } from '../api/invoice.api'
import { invoiceKeys } from '../api/invoice.keys'
import type { ListInvoicesParams } from '../types'

export const useInvoices = (params: ListInvoicesParams) =>
  useQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: () => listInvoices(params),
    placeholderData: keepPreviousData,
  })

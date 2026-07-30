import type { ListInvoicesParams } from '../types'

export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (params: ListInvoicesParams) => [...invoiceKeys.all, 'list', params] as const,
  detail: (invoiceId: string) => [...invoiceKeys.all, 'detail', invoiceId] as const,
}

import { useMutation } from '@tanstack/react-query'
import { createPaymentLink } from '../api/invoice.api'
import type { InvoiceError, PaymentLink } from '../types'

export const useCreateInvoicePaymentLink = (invoiceId: string) =>
  useMutation<PaymentLink, InvoiceError, void>({
    mutationFn: () => createPaymentLink(invoiceId),
  })

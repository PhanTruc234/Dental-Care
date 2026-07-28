import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QK } from '@/shared/constants/queryKeys'
import {
  cancelInvoice,
  createFromTreatment,
  createPaymentLink,
  createRetailInvoice,
  getInvoice,
  listInvoices,
  recordPayment,
} from '../api/invoice.api'
import type {
  CreateFromTreatmentPayload,
  CreateRetailPayload,
  InvoiceDetail,
  InvoiceError,
  ListInvoicesParams,
  PaymentLink,
  RecordPaymentPayload,
} from '../types'

export const useInvoices = (params: ListInvoicesParams) =>
  useQuery({
    queryKey: QK.invoices(params),
    queryFn: () => listInvoices(params),
    placeholderData: keepPreviousData,
  })

export const useInvoice = (invoiceId: string) =>
  useQuery({
    queryKey: QK.invoice(invoiceId),
    queryFn: () => getInvoice(invoiceId),
    enabled: !!invoiceId,
  })

const useInvoiceInvalidation = (invoiceId?: string) => {
  const queryClient = useQueryClient()
  return (invoice?: InvoiceDetail) => {
    queryClient.invalidateQueries({ queryKey: ['invoices'] })
    if (invoiceId) {
      if (invoice) queryClient.setQueryData(QK.invoice(invoiceId), invoice)
      else queryClient.invalidateQueries({ queryKey: QK.invoice(invoiceId) })
    }
  }
}

export const useCreateFromTreatment = () => {
  const invalidate = useInvoiceInvalidation()
  return useMutation<InvoiceDetail, InvoiceError, CreateFromTreatmentPayload>({
    mutationFn: createFromTreatment,
    onSuccess: invalidate,
  })
}

export const useCreateRetailInvoice = () => {
  const invalidate = useInvoiceInvalidation()
  return useMutation<InvoiceDetail, InvoiceError, CreateRetailPayload>({
    mutationFn: createRetailInvoice,
    onSuccess: invalidate,
  })
}

export const useRecordInvoicePayment = (invoiceId: string) => {
  const invalidate = useInvoiceInvalidation(invoiceId)
  return useMutation<InvoiceDetail, InvoiceError, RecordPaymentPayload>({
    mutationFn: (body) => recordPayment(invoiceId, body),
    onSuccess: invalidate,
  })
}

export const useCreateInvoicePaymentLink = (invoiceId: string) =>
  useMutation<PaymentLink, InvoiceError, void>({
    mutationFn: () => createPaymentLink(invoiceId),
  })

export const useCancelInvoice = (invoiceId: string) => {
  const invalidate = useInvoiceInvalidation(invoiceId)
  return useMutation<InvoiceDetail, InvoiceError, string>({
    mutationFn: (reason) => cancelInvoice(invoiceId, reason),
    onSuccess: invalidate,
  })
}

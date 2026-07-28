import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type {
  CreateFromTreatmentPayload,
  CreateRetailPayload,
  InvoiceDetail,
  InvoiceListItem,
  ListInvoicesParams,
  PaymentLink,
  RecordPaymentPayload,
} from '../types'

const BASE = ENDPOINTS.INVOICES

export const listInvoices = async (params: ListInvoicesParams) => {
  const res = await axiosClient.get<Envelope<Paged<InvoiceListItem>>>(BASE, { params })
  return res.data.data
}

export const getInvoice = async (invoiceId: string) => {
  const res = await axiosClient.get<Envelope<InvoiceDetail>>(`${BASE}/${invoiceId}`)
  return res.data.data
}

export const createFromTreatment = async (body: CreateFromTreatmentPayload) => {
  const res = await axiosClient.post<Envelope<InvoiceDetail>>(`${BASE}/from-treatment`, body)
  return res.data.data
}

export const createRetailInvoice = async (body: CreateRetailPayload) => {
  const res = await axiosClient.post<Envelope<InvoiceDetail>>(`${BASE}/retail`, body)
  return res.data.data
}

export const recordPayment = async (invoiceId: string, body: RecordPaymentPayload) => {
  const res = await axiosClient.post<Envelope<InvoiceDetail>>(`${BASE}/${invoiceId}/payments`, body)
  return res.data.data
}

export const createPaymentLink = async (invoiceId: string) => {
  const res = await axiosClient.post<Envelope<PaymentLink>>(`${BASE}/${invoiceId}/payment-link`, {})
  return res.data.data
}

export const reconcilePayment = async (invoiceId: string) => {
  const res = await axiosClient.post<Envelope<InvoiceDetail>>(`${BASE}/${invoiceId}/reconcile-payment`)
  return res.data.data
}

export const cancelInvoice = async (invoiceId: string, reason: string) => {
  const res = await axiosClient.post<Envelope<InvoiceDetail>>(`${BASE}/${invoiceId}/cancel`, { reason })
  return res.data.data
}

export const getInvoicePdf = async (invoiceId: string) => {
  const res = await axiosClient.get<Blob>(`${BASE}/${invoiceId}/pdf`, { responseType: 'blob' })
  return res.data
}

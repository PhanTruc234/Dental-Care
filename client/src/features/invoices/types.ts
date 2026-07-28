export const INVOICE_STATUSES = {
  UNPAID: 'UNPAID',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
} as const

export type InvoiceStatus = (typeof INVOICE_STATUSES)[keyof typeof INVOICE_STATUSES]

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  UNPAID: 'Chưa thanh toán',
  PARTIALLY_PAID: 'Thanh toán một phần',
  PAID: 'Đã thanh toán',
  CANCELLED: 'Đã huỷ',
}

export const INVOICE_STATUS_BADGES: Record<InvoiceStatus, string> = {
  UNPAID: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  PARTIALLY_PAID: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
  PAID: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  CANCELLED: 'bg-muted text-muted-foreground',
}

export const PAYMENT_METHODS = {
  CASH: 'CASH',
  TRANSFER: 'TRANSFER',
  CARD: 'CARD',
  PAYOS: 'PAYOS',
} as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS]
export type ManualPaymentMethod = Exclude<PaymentMethod, 'PAYOS'>

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Tiền mặt',
  TRANSFER: 'Chuyển khoản',
  CARD: 'Thẻ',
  PAYOS: 'PayOS',
}

export type InvoiceListItem = {
  invoiceId: string
  invoiceNo: string
  patientName: string
  status: InvoiceStatus
  finalAmount: number
  paid: number
  issuedAt: string
}

export type InvoiceItem = {
  invoiceItemId: string
  itemType: 'SERVICE' | 'MEDICINE'
  name: string
  code: string | null
  quantity: number
  unitPrice: number
  subtotal: number
}

export type InvoicePayment = {
  paymentId: string
  amount: number
  method: PaymentMethod
  paidAt: string
  note: string | null
}

export type InvoiceDetail = {
  invoiceId: string
  invoiceNo: string
  status: InvoiceStatus
  treatmentRecordId: string | null
  patient: {
    patientId: string
    patientCode: string
    fullName: string
    phone: string | null
  }
  totalAmount: number
  discount: number
  finalAmount: number
  paid: number
  remaining: number
  hasPdf: boolean
  cancelReason: string | null
  issuedAt: string
  items: InvoiceItem[]
  payments: InvoicePayment[]
}

export type PaymentLink = {
  reused: boolean
  orderCode: string
  amount: number
  checkoutUrl: string | null
  qrCode: string | null
  expiresAt: string
}

export type ListInvoicesParams = {
  page?: number
  limit?: number
  patientId?: string
  status?: InvoiceStatus
  from?: string
  to?: string
}

export type CreateFromTreatmentPayload = {
  treatmentRecordId: string
  discount?: number
}

export type CreateRetailPayload = {
  patientId: string
  discount?: number
  items: Array<{ medicineId: string; quantity: number }>
}

export type RecordPaymentPayload = {
  amount: number
  method: ManualPaymentMethod
  note?: string
}

export type InvoiceError = {
  message?: string
  details?: { reason?: string }
}

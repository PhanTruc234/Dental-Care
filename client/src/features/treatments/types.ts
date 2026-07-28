export const TREATMENT_STATUSES = { DRAFT: 'DRAFT', FINALIZED: 'FINALIZED', VOIDED: 'VOIDED' } as const
export type TreatmentStatus = (typeof TREATMENT_STATUSES)[keyof typeof TREATMENT_STATUSES]
export const TS_LABELS: Record<TreatmentStatus, string> = { DRAFT: 'Nháp', FINALIZED: 'Đã chốt', VOIDED: 'Đã huỷ' }
export const TS_BADGE: Record<TreatmentStatus, string> = {
  DRAFT: 'bg-amber-50 text-amber-600',
  FINALIZED: 'bg-green-50 text-green-600',
  VOIDED: 'bg-muted text-muted-foreground',
}

export const ATTACHMENT_TYPES = { XRAY: 'XRAY', PHOTO: 'PHOTO', PDF: 'PDF', OTHER: 'OTHER' } as const
export type AttachmentType = (typeof ATTACHMENT_TYPES)[keyof typeof ATTACHMENT_TYPES]
export const ATTACHMENT_LABELS: Record<AttachmentType, string> = { XRAY: 'X-quang', PHOTO: 'Ảnh', PDF: 'PDF', OTHER: 'Khác' }

export type TItem = { treatmentItemId: string; serviceId: string; serviceName: string; serviceCode: string; quantity: number; unitPrice: number; commissionRate: number }
export type TPrescription = { prescriptionId: string; medicineId: string; medicineName: string; medicineCode: string; quantity: number; unitPrice: number; dosage: string; instruction: string | null }
export type TAttachment = { attachmentId: string; type: AttachmentType; fileName: string; uploadedAt: string }

export type RecordDetail = {
  treatmentRecordId: string
  status: TreatmentStatus
  patient: { patientId: string; patientCode: string; fullName: string; allergy: string | null }
  dentist: { staffId: string; fullName: string }
  appointmentId: string | null
  diagnosis: string | null
  treatmentPlan: string | null
  note: string | null
  treatedAt: string
  createdAt: string
  items: TItem[]
  prescriptions: TPrescription[]
  attachments: TAttachment[]
}

export type RecordListItem = {
  treatmentRecordId: string
  status: TreatmentStatus
  patientName: string
  patientCode: string
  patientPhone: string | null
  dentistName: string
  diagnosis: string | null
  treatedAt: string
}

export type ListRecordsParams = {
  page?: number
  limit?: number
  search?: string
  patientId?: string
  dentistId?: string
  status?: TreatmentStatus
  from?: string
  to?: string
  withoutInvoice?: boolean
}

export type CreateRecordPayload = {
  patientId: string
  dentistId?: string
  appointmentId?: string
  diagnosis?: string
  treatmentPlan?: string
  note?: string
}
export type AddItemPayload = { serviceId: string; quantity: number }
export type AddPrescriptionPayload = { medicineId: string; quantity: number; dosage: string; instruction?: string; confirmAllergy?: boolean }

export type TxError = { message?: string; details?: { reason?: string } }

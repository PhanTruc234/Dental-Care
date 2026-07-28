import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type {
  AddItemPayload, AddPrescriptionPayload, AttachmentType, CreateRecordPayload,
  ListRecordsParams, RecordDetail, RecordListItem, TAttachment,
} from '../types'

const BASE = ENDPOINTS.TREATMENTS

export const listRecords = async (params: ListRecordsParams) => {
  const res = await axiosClient.get<Envelope<Paged<RecordListItem>>>(BASE, { params })
  return res.data.data
}
export const getRecord = async (id: string) => {
  const res = await axiosClient.get<Envelope<RecordDetail>>(`${BASE}/${id}`)
  return res.data.data
}
export const createRecord = async (body: CreateRecordPayload) => {
  const res = await axiosClient.post<Envelope<RecordDetail>>(BASE, body)
  return res.data.data
}
export const addItem = async (id: string, body: AddItemPayload) => {
  const res = await axiosClient.post<Envelope<RecordDetail>>(`${BASE}/${id}/items`, body)
  return res.data.data
}
export const removeItem = async (id: string, itemId: string) => {
  const res = await axiosClient.delete<Envelope<RecordDetail>>(`${BASE}/${id}/items/${itemId}`)
  return res.data.data
}
export const addPrescription = async (id: string, body: AddPrescriptionPayload) => {
  const res = await axiosClient.post<Envelope<RecordDetail>>(`${BASE}/${id}/prescriptions`, body)
  return res.data.data
}
export const removePrescription = async (id: string, prescriptionId: string) => {
  const res = await axiosClient.delete<Envelope<RecordDetail>>(`${BASE}/${id}/prescriptions/${prescriptionId}`)
  return res.data.data
}
export const finalizeRecord = async (id: string) => {
  const res = await axiosClient.post<Envelope<RecordDetail>>(`${BASE}/${id}/finalize`)
  return res.data.data
}
export const voidRecord = async (id: string, reason: string) => {
  const res = await axiosClient.post<Envelope<RecordDetail>>(`${BASE}/${id}/void`, { reason })
  return res.data.data
}
export const uploadAttachment = async (id: string, file: File, type: AttachmentType) => {
  const form = new FormData()
  form.append('file', file)
  form.append('type', type)
  const res = await axiosClient.post<Envelope<TAttachment>>(`${BASE}/${id}/attachments`, form, {
    headers: { 'Content-Type': undefined },
  })
  return res.data.data
}
export const getAttachmentUrl = async (attachmentId: string) => {
  const res = await axiosClient.get<Envelope<{ url: string; expiresIn: number }>>(`${BASE}/attachments/${attachmentId}/url`)
  return res.data.data
}
export const deleteAttachment = async (attachmentId: string) => {
  const res = await axiosClient.delete<Envelope<null>>(`${BASE}/attachments/${attachmentId}`)
  return res.data.data
}

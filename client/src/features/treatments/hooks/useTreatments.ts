import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addItem, addPrescription, createRecord, deleteAttachment, finalizeRecord, getRecord,
  listRecords, removeItem, removePrescription, uploadAttachment, voidRecord,
} from '../api/treatment.api'
import type {
  AddItemPayload, AddPrescriptionPayload, AttachmentType, CreateRecordPayload,
  ListRecordsParams, RecordDetail, TAttachment, TxError,
} from '../types'

export const useRecords = (params: ListRecordsParams) =>
  useQuery({ queryKey: ['treatments', params], queryFn: () => listRecords(params), placeholderData: keepPreviousData })

export const useRecord = (id: string) =>
  useQuery({ queryKey: ['treatment', id], queryFn: () => getRecord(id), enabled: !!id })

const useInvalidate = (id?: string, includeAppointments = false) => {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['treatments'] })
    if (id) qc.invalidateQueries({ queryKey: ['treatment', id] })
    if (includeAppointments) qc.invalidateQueries({ queryKey: ['appointments'] })
  }
}

export const useCreateRecord = () => {
  const invalidate = useInvalidate(undefined, true)
  return useMutation<RecordDetail, TxError, CreateRecordPayload>({
    mutationFn: createRecord,
    onSuccess: invalidate,
  })
}

export const useAddItem = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<RecordDetail, TxError, AddItemPayload>({ mutationFn: (b) => addItem(id, b), onSuccess: invalidate })
}
export const useRemoveItem = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<RecordDetail, TxError, string>({ mutationFn: (itemId) => removeItem(id, itemId), onSuccess: invalidate })
}
export const useAddPrescription = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<RecordDetail, TxError, AddPrescriptionPayload>({ mutationFn: (b) => addPrescription(id, b), onSuccess: invalidate })
}
export const useRemovePrescription = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<RecordDetail, TxError, string>({ mutationFn: (pid) => removePrescription(id, pid), onSuccess: invalidate })
}
export const useFinalize = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<RecordDetail, TxError, void>({ mutationFn: () => finalizeRecord(id), onSuccess: invalidate })
}
export const useVoid = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<RecordDetail, TxError, string>({ mutationFn: (reason) => voidRecord(id, reason), onSuccess: invalidate })
}
export const useUploadAttachment = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<TAttachment, TxError, { file: File; type: AttachmentType }>({
    mutationFn: ({ file, type }) => uploadAttachment(id, file, type),
    onSuccess: invalidate,
  })
}
export const useDeleteAttachment = (id: string) => {
  const invalidate = useInvalidate(id)
  return useMutation<null, TxError, string>({ mutationFn: (attId) => deleteAttachment(attId), onSuccess: invalidate })
}

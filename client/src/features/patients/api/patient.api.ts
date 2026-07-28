import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type {
  CreatePatientPayload,
  ListPatientsParams,
  PatientDetail,
  PatientListItem,
  UpdatePatientPayload,
} from '../types'

export const listPatients = (params: ListPatientsParams) =>
  axiosClient
    .get<Envelope<Paged<PatientListItem>>>(ENDPOINTS.PATIENTS, { params })
    .then((r) => r.data.data)

export const getPatient = (id: string) =>
  axiosClient.get<Envelope<PatientDetail>>(`${ENDPOINTS.PATIENTS}/${id}`).then((r) => r.data.data)

export const createPatient = (body: CreatePatientPayload) =>
  axiosClient.post<Envelope<PatientDetail>>(ENDPOINTS.PATIENTS, body).then((r) => r.data.data)

export const updatePatient = (id: string, body: UpdatePatientPayload) =>
  axiosClient.patch<Envelope<PatientDetail>>(`${ENDPOINTS.PATIENTS}/${id}`, body).then((r) => r.data.data)

export const deletePatient = (id: string) =>
  axiosClient.delete<Envelope<null>>(`${ENDPOINTS.PATIENTS}/${id}`).then((r) => r.data.data)

export const restorePatient = (id: string) =>
  axiosClient
    .post<Envelope<PatientDetail>>(`${ENDPOINTS.PATIENTS}/${id}/restore`)
    .then((r) => r.data.data)

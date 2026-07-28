import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type { ListMedicinesParams, MedicineItem, MedicinePayload } from '../types'

const BASE = ENDPOINTS.MEDICINES

export const listMedicines = async (params: ListMedicinesParams) => {
  const res = await axiosClient.get<Envelope<Paged<MedicineItem>>>(BASE, { params })
  return res.data.data
}
export const createMedicine = async (body: MedicinePayload) => {
  const res = await axiosClient.post<Envelope<MedicineItem>>(BASE, body)
  return res.data.data
}
export const updateMedicine = async (id: string, body: MedicinePayload) => {
  const res = await axiosClient.patch<Envelope<MedicineItem>>(`${BASE}/${id}`, body)
  return res.data.data
}

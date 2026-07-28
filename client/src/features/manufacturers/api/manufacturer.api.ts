import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type { ListManufacturersParams, Manufacturer, ManufacturerPayload } from '../types'

const BASE = ENDPOINTS.MANUFACTURERS

export const listManufacturers = async (params?: ListManufacturersParams) => {
  const res = await axiosClient.get<Envelope<Manufacturer[]>>(BASE, { params })
  return res.data.data
}

export const createManufacturer = async (body: ManufacturerPayload) => {
  const res = await axiosClient.post<Envelope<Manufacturer>>(BASE, body)
  return res.data.data
}

export const updateManufacturer = async (id: string, body: ManufacturerPayload) => {
  const res = await axiosClient.patch<Envelope<Manufacturer>>(`${BASE}/${id}`, body)
  return res.data.data
}

export const deleteManufacturer = async (id: string) => {
  const res = await axiosClient.delete<Envelope<null>>(`${BASE}/${id}`)
  return res.data.data
}

import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type { ListServicesParams, ServiceItem, ServicePayload } from '../types'

const BASE = ENDPOINTS.SERVICES

export const listServices = async (params: ListServicesParams) => {
  const res = await axiosClient.get<Envelope<Paged<ServiceItem>>>(BASE, { params })
  return res.data.data
}

export const createService = async (body: ServicePayload) => {
  const res = await axiosClient.post<Envelope<ServiceItem>>(BASE, body)
  return res.data.data
}

export const updateService = async (id: string, body: ServicePayload) => {
  const res = await axiosClient.patch<Envelope<ServiceItem>>(`${BASE}/${id}`, body)
  return res.data.data
}

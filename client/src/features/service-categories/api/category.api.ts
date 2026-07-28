import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type { CategoryPayload, ServiceCategory } from '../types'

const BASE = ENDPOINTS.SERVICE_CATEGORIES

export const listCategories = async (search?: string) => {
  const res = await axiosClient.get<Envelope<ServiceCategory[]>>(BASE, { params: search ? { search } : {} })
  return res.data.data
}

export const createCategory = async (body: CategoryPayload) => {
  const res = await axiosClient.post<Envelope<ServiceCategory>>(BASE, body)
  return res.data.data
}

export const updateCategory = async (id: string, body: CategoryPayload) => {
  const res = await axiosClient.patch<Envelope<ServiceCategory>>(`${BASE}/${id}`, body)
  return res.data.data
}

export const deleteCategory = async (id: string) => {
  const res = await axiosClient.delete<Envelope<null>>(`${BASE}/${id}`)
  return res.data.data
}

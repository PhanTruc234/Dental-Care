import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type { CreateStaffPayload, ListStaffParams, StaffDetail, StaffListItem, UpdateStaffPayload } from '../types'

export const listStaff = async (params: ListStaffParams) => {
  const res = await axiosClient.get<Envelope<Paged<StaffListItem>>>(ENDPOINTS.STAFF, { params })
  return res.data.data
}

export const createStaff = async (body: CreateStaffPayload) => {
  const res = await axiosClient.post<Envelope<StaffListItem>>(ENDPOINTS.STAFF, body)
  return res.data.data
}
export const getStaff = async (id: string) => {
  const res = await axiosClient.get<Envelope<StaffDetail>>(`${ENDPOINTS.STAFF}/${id}`)
  return res.data.data
}
export const updateStaff = async (id: string, body: UpdateStaffPayload) => {
  const res = await axiosClient.patch<Envelope<StaffDetail>>(`${ENDPOINTS.STAFF}/${id}`, body)
  return res.data.data
}

import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type {
  BulkResult,
  BulkSchedulePayload,
  CopyResult,
  CopySchedulePayload,
  CreateSchedulePayload,
  ListSchedulesParams,
  ScheduleItem,
  UpdateSchedulePayload,
} from '../types'

export const listSchedules = (params: ListSchedulesParams) =>
  axiosClient
    .get<Envelope<ScheduleItem[]>>(ENDPOINTS.SCHEDULES, { params })
    .then((r) => r.data.data)

export const createSchedule = (body: CreateSchedulePayload) =>
  axiosClient.post<Envelope<ScheduleItem>>(ENDPOINTS.SCHEDULES, body).then((r) => r.data.data)

export const bulkCreateSchedules = (body: BulkSchedulePayload) =>
  axiosClient.post<Envelope<BulkResult>>(`${ENDPOINTS.SCHEDULES}/bulk`, body).then((r) => r.data.data)

export const updateSchedule = (id: string, body: UpdateSchedulePayload) =>
  axiosClient
    .patch<Envelope<ScheduleItem>>(`${ENDPOINTS.SCHEDULES}/${id}`, body)
    .then((r) => r.data.data)

export const deleteSchedule = (id: string) =>
  axiosClient.delete<Envelope<null>>(`${ENDPOINTS.SCHEDULES}/${id}`).then((r) => r.data.data)

export const copySchedules = (body: CopySchedulePayload) =>
  axiosClient.post<Envelope<CopyResult>>(`${ENDPOINTS.SCHEDULES}/copy`, body).then((r) => r.data.data)

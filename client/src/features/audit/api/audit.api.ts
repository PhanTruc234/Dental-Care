import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type { AuditLogItem, ListAuditLogsParams } from '../types'

export const listAuditLogs = async (params: ListAuditLogsParams) => {
  const res = await axiosClient.get<Envelope<Paged<AuditLogItem>>>(ENDPOINTS.AUDIT, { params })
  return res.data.data
}

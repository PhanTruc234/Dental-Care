import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listAuditLogs } from '../api/audit.api'
import type { ListAuditLogsParams } from '../types'

export const useAuditLogs = (params: ListAuditLogsParams) =>
  useQuery({ queryKey: ['audit-logs', params], queryFn: () => listAuditLogs(params), placeholderData: keepPreviousData })

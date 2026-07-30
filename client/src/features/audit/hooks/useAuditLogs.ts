import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listAuditLogs } from '../api/audit.api'
import { auditKeys } from '../api/audit.keys'
import type { ListAuditLogsParams } from '../types'

export const useAuditLogs = (params: ListAuditLogsParams) =>
  useQuery({
    queryKey: auditKeys.list(params),
    queryFn: () => listAuditLogs(params),
    placeholderData: keepPreviousData,
  })

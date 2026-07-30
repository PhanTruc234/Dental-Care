import type { ListAuditLogsParams } from '../types'

export const auditKeys = {
  all: ['audit-logs'] as const,
  list: (params: ListAuditLogsParams) => [...auditKeys.all, 'list', params] as const,
}

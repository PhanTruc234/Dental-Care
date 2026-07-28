export type AuditLogItem = {
  auditLogId: string
  action: string
  entity: string
  entityId: string | null
  actor: { userId: string; email: string; role: string } | null
  ip: string | null
  device: string | null
  oldValue: unknown
  newValue: unknown
  createdAt: string
}

export type ListAuditLogsParams = {
  page?: number
  limit?: number
  userId?: string
  entity?: string
  entityId?: string
  action?: string
  from?: string
  to?: string
}

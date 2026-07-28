import { Fragment, useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDateTime } from '@/lib/formatDate'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useAuditLogs } from '../hooks/useAuditLogs'

const LIMIT = 20
const inputCls = 'rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

function json(v: unknown) {
  if (v == null) return '—'
  try {
    return JSON.stringify(v, null, 2)
  } catch {
    return String(v)
  }
}

export default function AuditPage() {
  const [page, setPage] = useState(1)
  const [entityInput, setEntityInput] = useState('')
  const [actionInput, setActionInput] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const entity = useDebounce(entityInput.trim(), 400)
  const action = useDebounce(actionInput.trim(), 400)

  useEffect(() => setPage(1), [entity, action, from, to])

  const { data, isLoading, isError } = useAuditLogs({
    page,
    limit: LIMIT,
    entity: entity || undefined,
    action: action || undefined,
    from: from || undefined,
    to: to || undefined,
  })
  const items = data?.items ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Nhật ký hệ thống</h1>
        <p className="text-sm text-muted-foreground">Lịch sử thao tác của người dùng và hệ thống</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input value={entityInput} onChange={(e) => setEntityInput(e.target.value)} placeholder="Bảng (Patient, Service…)" className={inputCls} />
        <input value={actionInput} onChange={(e) => setActionInput(e.target.value)} placeholder="Hành động (LOGIN, SERVICE_UPDATED…)" className={inputCls} />
        <label className="flex items-center gap-1 text-sm text-muted-foreground">Từ <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} /></label>
        <label className="flex items-center gap-1 text-sm text-muted-foreground">Đến <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} /></label>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Thời gian</th>
                <th className="px-4 py-3 font-medium">Hành động</th>
                <th className="px-4 py-3 font-medium">Bảng</th>
                <th className="px-4 py-3 font-medium">Người thực hiện</th>
                <th className="px-4 py-3 font-medium">IP / Thiết bị</th>
                <th className="px-4 py-3 text-right font-medium">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
              {!isLoading && items.map((l) => {
                const open = expanded === l.auditLogId
                return (
                  <Fragment key={l.auditLogId}>
                    <tr className="border-b transition last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{l.action}</span>
                      </td>
                      <td className="px-4 py-3">
                        {l.entity}
                        {l.entityId && <span className="block text-[11px] text-muted-foreground">{l.entityId.slice(0, 8)}…</span>}
                      </td>
                      <td className="px-4 py-3">{l.actor ? `${l.actor.email} (${l.actor.role})` : <span className="text-muted-foreground">Hệ thống</span>}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {l.ip ?? '—'}
                        {l.device && <span className="block">{l.device}</span>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => setExpanded(open ? null : l.auditLogId)} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted">
                          <ChevronDown className={`size-3.5 transition ${open ? 'rotate-180' : ''}`} /> Xem
                        </button>
                      </td>
                    </tr>
                    {open && (
                      <tr className="border-b bg-muted/20">
                        <td colSpan={6} className="px-4 py-3">
                          <div className="grid gap-3 md:grid-cols-2">
                            <div>
                              <div className="mb-1 text-xs font-semibold text-muted-foreground">Giá trị cũ</div>
                              <pre className="max-h-60 overflow-auto rounded-md border bg-background p-2 text-xs">{json(l.oldValue)}</pre>
                            </div>
                            <div>
                              <div className="mb-1 text-xs font-semibold text-muted-foreground">Giá trị mới</div>
                              <pre className="max-h-60 overflow-auto rounded-md border bg-background p-2 text-xs">{json(l.newValue)}</pre>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
        {!isLoading && isError && <div className="p-8 text-center text-sm text-destructive">Không tải được nhật ký.</div>}
        {!isLoading && !isError && items.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">Không có bản ghi.</div>}
        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">{total} bản ghi</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /> Trước</button>
              <span className="text-muted-foreground">Trang {page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40">Sau <ChevronRight className="size-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

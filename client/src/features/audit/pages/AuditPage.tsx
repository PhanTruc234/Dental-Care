import { useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, RotateCcw, ScrollText } from 'lucide-react'
import { formatDateTime } from '@/lib/formatDate'
import { ROLE_LABELS, type Role } from '@/shared/constants/roles'
import {
  ACTION_GROUPS, ENTITY_FILTER_OPTIONS, TONE_STYLES,
  formatRelativeVi, getActionMeta, getEntityLabel, getFieldLabel,
} from '../labels'
import { useAuditLogs } from '../hooks/useAuditLogs'
import type { AuditLogItem } from '../types'

const LIMIT = 20
const inputCls = 'h-9 rounded-lg border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring'

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const actorLine = (actor: AuditLogItem['actor']): string => {
  if (!actor) return 'Hệ thống tự động'
  const role = ROLE_LABELS[actor.role as Role] ?? actor.role
  return `${role} · ${actor.email}`
}

const asObject = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null

const formatScalar = (v: unknown): string => {
  if (v == null || v === '') return '—'
  if (typeof v === 'boolean') return v ? 'Có' : 'Không'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

/** Bảng so sánh "trước → sau" thay cho khối JSON thô. */
function ValueDiff({ oldValue, newValue }: { oldValue: unknown; newValue: unknown }) {
  const oldObj = asObject(oldValue)
  const newObj = asObject(newValue)

  if (oldValue == null && newValue == null) {
    return <p className="text-sm text-muted-foreground">Không có dữ liệu thay đổi.</p>
  }

  if (oldObj || newObj) {
    const keys = Array.from(new Set([...Object.keys(oldObj ?? {}), ...Object.keys(newObj ?? {})]))
    return (
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
              <th className="px-3 py-2 font-medium">Thông tin</th>
              <th className="px-3 py-2 font-medium">Trước</th>
              <th className="px-3 py-2 font-medium">Sau</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const before = oldObj?.[k]
              const after = newObj?.[k]
              const changed = JSON.stringify(before) !== JSON.stringify(after)
              return (
                <tr key={k} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium text-muted-foreground">{getFieldLabel(k)}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatScalar(before)}</td>
                  <td className={`px-3 py-2 ${changed ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                    {formatScalar(after)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div>
        <div className="mb-1 text-xs text-muted-foreground">Trước</div>
        <div className="rounded-lg border bg-background px-3 py-2 text-sm">{formatScalar(oldValue)}</div>
      </div>
      <div>
        <div className="mb-1 text-xs text-muted-foreground">Sau</div>
        <div className="rounded-lg border bg-background px-3 py-2 text-sm">{formatScalar(newValue)}</div>
      </div>
    </div>
  )
}

function LogRow({ log }: { log: AuditLogItem }) {
  const [open, setOpen] = useState(false)
  const meta = getActionMeta(log.action)
  const Icon = meta.icon
  const tone = TONE_STYLES[meta.tone]
  const hasDetails = Boolean(log.entityId || log.ip || log.device || log.oldValue != null || log.newValue != null)

  return (
    <li className="p-4 transition hover:bg-muted/30">
      <div className="flex gap-3">
        <div className={`grid size-10 shrink-0 place-items-center rounded-full ${tone.icon}`}>
          <Icon className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium leading-tight">{meta.label}</p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{actorLine(log.actor)}</p>
            </div>
            <time
              className="shrink-0 whitespace-nowrap text-xs text-muted-foreground"
              title={formatDateTime(log.createdAt)}
            >
              {formatRelativeVi(log.createdAt)}
            </time>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tone.badge}`}>
              {capitalize(getEntityLabel(log.entity))}
            </span>
            {hasDetails && (
              <button
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ChevronDown className={`size-3.5 transition ${open ? 'rotate-180' : ''}`} />
                Chi tiết kỹ thuật
              </button>
            )}
          </div>

          {open && (
            <div className="mt-3 space-y-3 rounded-lg border bg-muted/20 p-3">
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Thời điểm</dt>
                  <dd>{formatDateTime(log.createdAt)}</dd>
                </div>
                {log.entityId && (
                  <div className="flex justify-between gap-2 sm:block">
                    <dt className="text-xs text-muted-foreground">Mã đối tượng</dt>
                    <dd className="break-all font-mono text-xs">{log.entityId}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Địa chỉ IP</dt>
                  <dd className="font-mono text-xs">{log.ip ?? '—'}</dd>
                </div>
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Thiết bị</dt>
                  <dd>{log.device ?? '—'}</dd>
                </div>
              </dl>
              {(log.oldValue != null || log.newValue != null) && (
                <div>
                  <div className="mb-1.5 text-xs font-semibold text-muted-foreground">Thay đổi dữ liệu</div>
                  <ValueDiff oldValue={log.oldValue} newValue={log.newValue} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

export default function AuditPage() {
  const [page, setPage] = useState(1)
  const [action, setAction] = useState('')
  const [entity, setEntity] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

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
  const hasFilter = Boolean(action || entity || from || to)

  const resetFilters = () => {
    setAction('')
    setEntity('')
    setFrom('')
    setTo('')
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Nhật ký hoạt động</h1>
        <p className="text-sm text-muted-foreground">
          Danh sách những việc đã diễn ra trong hệ thống — ai làm gì, vào lúc nào. Nhấn “Chi tiết kỹ thuật” nếu cần xem thông tin đầy đủ.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Loại hoạt động</label>
          <select value={action} onChange={(e) => setAction(e.target.value)} className={inputCls}>
            <option value="">Tất cả hoạt động</option>
            {ACTION_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.actions.map((a) => (
                  <option key={a} value={a}>{getActionMeta(a).label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Đối tượng</label>
          <select value={entity} onChange={(e) => setEntity(e.target.value)} className={inputCls}>
            <option value="">Tất cả đối tượng</option>
            {ENTITY_FILTER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Từ ngày</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Đến ngày</label>
          <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={inputCls} />
        </div>
        {hasFilter && (
          <button
            onClick={resetFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" /> Xoá lọc
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        {isLoading && <div className="p-10 text-center text-sm text-muted-foreground">Đang tải…</div>}
        {!isLoading && isError && <div className="p-10 text-center text-sm text-destructive">Không tải được nhật ký.</div>}
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-12 text-center">
            <ScrollText className="size-8 text-muted-foreground/60" />
            <p className="text-sm text-muted-foreground">Chưa có hoạt động nào phù hợp.</p>
          </div>
        )}

        {!isLoading && !isError && items.length > 0 && (
          <ul className="divide-y">
            {items.map((log) => <LogRow key={log.auditLogId} log={log} />)}
          </ul>
        )}

        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">{total} hoạt động</span>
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

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Eye, Plus } from 'lucide-react'
import { formatDate } from '@/lib/formatDate'
import { useRecords } from '../hooks/useTreatments'
import { CreateRecordDialog } from '../components/CreateRecordDialog'
import { TREATMENT_STATUSES, TS_BADGE, TS_LABELS, type TreatmentStatus } from '../types'

const LIMIT = 10

export default function TreatmentsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<TreatmentStatus | ''>('')
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => setPage(1), [status])
  const { data, isLoading, isError } = useRecords({ page, limit: LIMIT, status: status || undefined })
  const items = data?.items ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Điều trị</h1>
          <p className="text-sm text-muted-foreground">Hồ sơ điều trị: chẩn đoán, dịch vụ, kê đơn, X-quang</p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90">
          <Plus className="size-4" /> Tạo hồ sơ
        </button>
      </div>

      <select value={status} onChange={(e) => setStatus(e.target.value as TreatmentStatus | '')} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
        <option value="">Tất cả trạng thái</option>
        {Object.values(TREATMENT_STATUSES).map((s) => <option key={s} value={s}>{TS_LABELS[s]}</option>)}
      </select>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Bệnh nhân</th>
                <th className="px-4 py-3 font-medium">Bác sĩ</th>
                <th className="px-4 py-3 font-medium">Chẩn đoán</th>
                <th className="px-4 py-3 font-medium">Ngày</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Đang tải…</td></tr>}
              {!isLoading && items.map((r) => (
                <tr key={r.treatmentRecordId} className="cursor-pointer border-b transition last:border-0 hover:bg-muted/30" onClick={() => navigate(`/admin/treatments/${r.treatmentRecordId}`)}>
                  <td className="px-4 py-3 font-medium">{r.patientName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.dentistName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.diagnosis ?? '—'}</td>
                  <td className="px-4 py-3">{formatDate(r.treatedAt)}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TS_BADGE[r.status]}`}>{TS_LABELS[r.status]}</span></td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary"><Eye className="size-3.5" /> Xem</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!isLoading && isError && <div className="p-8 text-center text-sm text-destructive">Không tải được hồ sơ.</div>}
        {!isLoading && !isError && items.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">Chưa có hồ sơ điều trị.</div>}
        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">{total} hồ sơ</span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /> Trước</button>
              <span className="text-muted-foreground">Trang {page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 hover:bg-muted disabled:opacity-40">Sau <ChevronRight className="size-4" /></button>
            </div>
          </div>
        )}
      </div>

      <CreateRecordDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  )
}

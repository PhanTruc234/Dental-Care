import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, Search, UserCog } from 'lucide-react'
import { ROLE_LABELS, type Role } from '@/shared/constants/roles'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useStaffList } from '../hooks/useStaffList'
import { STAFF_STATUS_LABELS, STAFF_STATUSES, type StaffStatus } from '../types'
import { useNavigate } from 'react-router-dom'

const LIMIT = 10
const STAFF_ROLES: Role[] = ['DENTIST', 'RECEPTIONIST', 'ASSISTANT', 'ADMIN']

const roleBadge: Record<string, string> = {
  ADMIN: 'bg-purple-50 text-purple-600',
  DENTIST: 'bg-teal-50 text-teal-600',
  RECEPTIONIST: 'bg-blue-50 text-blue-600',
  ASSISTANT: 'bg-amber-50 text-amber-600',
}
const statusBadge: Record<StaffStatus, string> = {
  ACTIVE: 'bg-primary/10 text-primary',
  INACTIVE: 'bg-muted text-muted-foreground',
  ON_LEAVE: 'bg-amber-50 text-amber-600',
}

export default function StaffPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [status, setStatus] = useState<StaffStatus | ''>('')
  const search = useDebounce(searchInput.trim(), 400)

  useEffect(() => {
    setPage(1)
  }, [search, role, status])

  const { data, isLoading, isError, isFetching } = useStaffList({
    page,
    limit: LIMIT,
    search: search || undefined,
    role: role || undefined,
    status: status || undefined,
  })

  const items = data?.items ?? []
  const total = data?.meta.total ?? 0
  const totalPages = data?.meta.totalPages ?? 1
  const from = total === 0 ? 0 : (page - 1) * LIMIT + 1
  const to = Math.min(page * LIMIT, total)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Nhân sự & Tài khoản</h1>
          <p className="text-sm text-muted-foreground">Tạo tài khoản và quản lý nhân viên phòng khám</p>
        </div>
        <button
          onClick={() => navigate("/admin/staff/new")}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 cursor-pointer"
        >
          <Plus className="size-4" /> Thêm nhân viên
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên, email, mã NV"
            className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value as Role | '')} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả vai trò</option>
          {STAFF_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as StaffStatus | '')} className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
          <option value="">Tất cả trạng thái</option>
          {Object.values(STAFF_STATUSES).map((s) => (
            <option key={s} value={s}>
              {STAFF_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Mã NV</th>
                <th className="px-4 py-3 font-medium">Họ tên</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Vai trò</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium">SĐT</th>
                <th className='px-4 py-3 font-medium'>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b last:border-0">
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-full max-w-32 animate-pulse rounded bg-muted" />
                      </td>
                    ))}
                  </tr>
                ))}
              {!isLoading &&
                items.map((s) => (
                  <tr key={s.staffId} className="border-b transition last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{s.employeeCode}</td>
                    <td className="px-4 py-3">{s.fullName}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.email}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${roleBadge[s.role] ?? 'bg-muted'}`}>
                        {ROLE_LABELS[s.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge[s.status]}`}>
                        {STAFF_STATUS_LABELS[s.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">{s.phone ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs transition hover:bg-muted cursor-pointer"
                        >
                          <Eye className="size-3.5" /> Xem
                        </button>
                        <button
                          onClick={() => navigate(`/admin/staff/${s.staffId}/edit`)}
                          className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs text-primary transition hover:bg-muted cursor-pointer"
                        >
                          <Pencil className="size-3.5" /> Sửa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {!isLoading && isError && (
          <div className="p-10 text-center text-sm text-destructive">Không tải được danh sách nhân sự.</div>
        )}
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <UserCog className="size-6" />
            </span>
            <p className="font-medium">Chưa có nhân viên</p>
            <p className="text-sm text-muted-foreground">Bấm "Thêm nhân viên" để tạo tài khoản đầu tiên.</p>
          </div>
        )}

        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">
              Hiển thị {from}–{to} của {total} nhân viên{isFetching ? ' • đang tải…' : ''}
            </span>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 transition hover:bg-muted disabled:opacity-40">
                <ChevronLeft className="size-4" /> Trước
              </button>
              <span className="text-muted-foreground">Trang {page}/{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 transition hover:bg-muted disabled:opacity-40">
                Sau <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

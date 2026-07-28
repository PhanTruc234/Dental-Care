import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, Search, Users } from 'lucide-react'
import { formatDate } from '@/lib/formatDate'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { usePatients } from '../hooks/usePatients'
import { GENDER_LABELS, GENDERS, type Gender } from '../types'

const LIMIT = 10

const genderBadge: Record<Gender, string> = {
  MALE: 'bg-blue-50 text-blue-600',
  FEMALE: 'bg-pink-50 text-pink-600',
  OTHER: 'bg-amber-50 text-amber-600',
  UNKNOWN: 'bg-muted text-muted-foreground',
}

export default function PatientsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [gender, setGender] = useState<Gender | ''>('')
  const search = useDebounce(searchInput.trim(), 400)
  useEffect(() => {
    setPage(1)
  }, [search, gender])

  const { data, isLoading, isError, isFetching } = usePatients({
    page,
    limit: LIMIT,
    search: search || undefined,
    gender: gender || undefined,
  })

  const items = data?.items ?? []
  const meta = data?.meta
  const total = meta?.total ?? 0
  const totalPages = meta?.totalPages ?? 1
  const from = total === 0 ? 0 : (page - 1) * LIMIT + 1
  const to = Math.min(page * LIMIT, total)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bệnh nhân</h1>
          <p className="text-sm text-muted-foreground">Quản lý danh sách bệnh nhân của phòng khám</p>
        </div>
        <button
          onClick={() => navigate('/admin/patients/new')}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 cursor-pointer"
        >
          <Plus className="size-4" /> Thêm bệnh nhân
        </button>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên hoặc số điện thoại"
            className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={gender}
          onChange={(e) => setGender(e.target.value as Gender | '')}
          className="rounded-lg border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Tất cả giới tính</option>
          <option value={GENDERS.MALE}>Nam</option>
          <option value={GENDERS.FEMALE}>Nữ</option>
          <option value={GENDERS.OTHER}>Khác</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Mã BN</th>
                <th className="px-4 py-3 font-medium">Họ tên</th>
                <th className="px-4 py-3 font-medium">SĐT</th>
                <th className="px-4 py-3 font-medium">Ngày sinh</th>
                <th className="px-4 py-3 font-medium">Giới tính</th>
                <th className="px-4 py-3 font-medium">CCCD</th>
                <th className="px-4 py-3 text-right font-medium">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b last:border-0">
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 w-full max-w-30 animate-pulse rounded bg-muted" />
                      </td>
                    ))}
                  </tr>
                ))}

              {!isLoading &&
                items.map((p) => (
                  <tr key={p.patientId} className="border-b transition last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{p.patientCode}</td>
                    <td className="px-4 py-3">{p.fullName}</td>
                    <td className="px-4 py-3">{p.phone ?? '—'}</td>
                    <td className="px-4 py-3">{p.dob ? formatDate(p.dob) : '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${genderBadge[p.gender]}`}>
                        {GENDER_LABELS[p.gender]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.citizenId ? (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{p.citizenId}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => navigate(`/admin/patients/${p.patientId}`)}
                          className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs transition hover:bg-muted cursor-pointer"
                        >
                          <Eye className="size-3.5" /> Xem
                        </button>
                        <button
                          onClick={() => navigate(`/admin/patients/${p.patientId}/edit`)}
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
          <div className="p-10 text-center text-sm text-destructive">
            Không tải được danh sách. Kiểm tra kết nối / đăng nhập.
          </div>
        )}
        {!isLoading && !isError && items.length === 0 && (
          <div className="flex flex-col items-center gap-2 p-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Users className="size-6" />
            </span>
            <p className="font-medium">Chưa có bệnh nhân nào</p>
            <p className="text-sm text-muted-foreground">
              {search ? 'Không tìm thấy kết quả phù hợp.' : 'Hãy thêm bệnh nhân đầu tiên để bắt đầu quản lý.'}
            </p>
          </div>
        )}
        {total > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground">
              Hiển thị {from}–{to} của {total} bệnh nhân{isFetching ? ' • đang tải…' : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 transition hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="size-4" /> Trước
              </button>
              <span className="text-muted-foreground">
                Trang {page}/{totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 transition hover:bg-muted disabled:opacity-40"
              >
                Sau <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

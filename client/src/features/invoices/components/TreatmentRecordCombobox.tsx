import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, LoaderCircle, Search } from 'lucide-react'
import { formatDate } from '@/lib/formatDate'
import { useRecords } from '@/features/treatments/hooks/useTreatments'
import type { RecordListItem } from '@/features/treatments/types'
import { useDebounce } from '@/shared/hooks/useDebounce'

const recordLabel = (record: RecordListItem) =>
  `${record.patientCode} · ${record.patientName} · ${formatDate(record.treatedAt)}`

export function TreatmentRecordCombobox({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<RecordListItem | null>(null)
  const debouncedSearch = useDebounce(search.trim(), 350)

  const records = useRecords({
    page: 1,
    limit: 10,
    status: 'FINALIZED',
    search: debouncedSearch || undefined,
    withoutInvoice: true,
  })
  const items = records.data?.items ?? []

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [])

  const choose = (record: RecordListItem) => {
    setSelected(record)
    setSearch('')
    setOpen(false)
    onChange(record.treatmentRecordId)
  }

  const clearSelection = () => {
    if (selected || value) {
      setSelected(null)
      onChange('')
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        role="combobox"
        aria-expanded={open}
        aria-controls="treatment-record-options"
        autoComplete="off"
        value={open ? search : selected ? recordLabel(selected) : search}
        onFocus={() => {
          setOpen(true)
          setSearch('')
        }}
        onChange={(event) => {
          clearSelection()
          setSearch(event.target.value)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
          if (event.key === 'Enter' && open && items.length > 0) {
            event.preventDefault()
            choose(items[0])
          }
        }}
        placeholder="Tìm tên, mã, SĐT bệnh nhân hoặc bác sĩ..."
        className="w-full rounded-md border bg-background py-2.5 pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      <button
        type="button"
        title="Mở danh sách hồ sơ"
        onClick={() => {
          setOpen((current) => !current)
          setSearch('')
        }}
        className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center text-muted-foreground"
      >
        <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          id="treatment-record-options"
          role="listbox"
          className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-md border bg-card p-1 shadow-lg"
        >
          {records.isFetching && (
            <div className="flex items-center justify-center gap-2 px-3 py-5 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" /> Đang tìm hồ sơ...
            </div>
          )}
          {!records.isFetching && items.map((record) => (
            <button
              key={record.treatmentRecordId}
              type="button"
              role="option"
              aria-selected={value === record.treatmentRecordId}
              onClick={() => choose(record)}
              className="flex w-full items-start gap-3 rounded px-3 py-2.5 text-left hover:bg-muted"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {record.patientName} <span className="font-normal text-muted-foreground">· {record.patientCode}</span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {record.patientPhone ?? 'Chưa có SĐT'} · BS. {record.dentistName} · {formatDate(record.treatedAt)}
                </span>
              </span>
              {value === record.treatmentRecordId && <Check className="mt-0.5 size-4 shrink-0 text-primary" />}
            </button>
          ))}
          {!records.isFetching && items.length === 0 && (
            <div className="px-3 py-6 text-center text-sm text-muted-foreground">
              {debouncedSearch ? 'Không tìm thấy hồ sơ phù hợp.' : 'Không còn hồ sơ đã chốt chưa lập hóa đơn.'}
            </div>
          )}
          {!records.isFetching && (records.data?.meta.total ?? 0) > items.length && (
            <p className="border-t px-3 py-2 text-center text-xs text-muted-foreground">
              Nhập thêm từ khoá để thu hẹp kết quả.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

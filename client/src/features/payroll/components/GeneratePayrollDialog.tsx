import { useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useGeneratePayroll } from '../hooks/useGeneratePayroll';

const now = new Date()
export const GeneratePayrollDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const [month, setMonth] = useState(now.getMonth() + 1)
    const [year, setYear] = useState(now.getFullYear())
    const gen = useGeneratePayroll()

    const submit = () => gen.mutate({ month, year }, {
        onSuccess: (r: any) => { toast.success(r?.message ?? 'Đã tạo bảng lương'); onClose() },
        onError: (e) => toast.error(e.message ?? 'Tạo bảng lương thất bại'),
    })
    return (
        <Modal open={open} onClose={onClose} title="Tạo bảng lương">
            <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Tự động tính lương cứng + hoa hồng (hoá đơn đã thu) + phạt trễ + trừ vắng cho <b>toàn bộ nhân viên đang làm</b>. Nên chạy sau khi kỳ kết thúc.</p>
                <div className="flex gap-3">
                    <label className="flex-1 text-sm font-medium">Tháng
                        <select value={month} onChange={(e) => setMonth(+e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm">
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>Tháng {m}</option>)}
                        </select>
                    </label>
                    <label className="flex-1 text-sm font-medium">Năm
                        <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm" />
                    </label>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                    <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
                    <button onClick={submit} disabled={gen.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                        {gen.isPending ? 'Đang tạo…' : 'Tạo bảng lương'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import dayjs from 'dayjs'
import { Modal } from '@/shared/components/Modal'
import { formatMoney } from '@/lib/formatMoney'
import { formatDate } from '@/lib/formatDate'
import { useStaffList } from '@/features/staff'
import { useSetSalary } from '../hooks/useSetSalary'
import { useSalaries } from '../hooks/useSalaries'


const schema = z.object({
    staffId: z.string().uuid('Chọn nhân viên'),
    baseSalary: z.number().positive('Phải lớn hơn 0'),
    effectiveFrom: z.string().min(1, 'Chọn ngày áp dụng'),
})
type Values = z.infer<typeof schema>
const inputCls = 'mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export const SalaryDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const { data: staff } = useStaffList({ limit: 100 })
    const setSalary = useSetSalary()
    const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            staffId: '',
            baseSalary: 0,
            effectiveFrom: dayjs().startOf('month').format('YYYY-MM-DD')
        },
    })
    const staffId = watch('staffId')
    const history = useSalaries(staffId, open && !!staffId)

    const onSubmit = (v: Values) => setSalary.mutate(v, {
        onSuccess: () => toast.success('Đã cập nhật lương cơ bản'),
        onError: (e) => toast.error(e.message ?? 'Lưu thất bại'),
    })

    return (
        <Modal open={open} onClose={() => { reset(); onClose() }} title="Thiết lập lương cơ bản">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                <div>
                    <label className="text-sm font-medium">Nhân viên *</label>
                    <select {...register('staffId')} className={`${inputCls} bg-background`}>
                        <option value="">— Chọn nhân viên —</option>
                        {(staff?.items ?? []).map((s) => <option key={s.staffId} value={s.staffId}>{s.fullName} · {s.employeeCode}</option>)}
                    </select>
                    {errors.staffId && <p className="text-xs text-destructive">{errors.staffId.message}</p>}
                </div>
                <div className="flex gap-3">
                    <div className="flex-1">
                        <label className="text-sm font-medium">Lương cơ bản (đ) *</label>
                        <input type="number" {...register('baseSalary', { valueAsNumber: true })} className={inputCls} />
                        {errors.baseSalary && <p className="text-xs text-destructive">{errors.baseSalary.message}</p>}
                    </div>
                    <div className="flex-1">
                        <label className="text-sm font-medium">Áp dụng từ *</label>
                        <input type="date" {...register('effectiveFrom')} className={inputCls} />
                    </div>
                </div>

                {staffId && (
                    <div className="rounded-lg border bg-muted/30 p-2 text-sm">
                        <div className="mb-1 font-medium">Lịch sử lương</div>
                        {(history.data ?? []).length === 0 && <p className="text-xs text-muted-foreground">Chưa có.</p>}
                        {(history.data ?? []).map((h) => (
                            <div key={h.salaryId} className="flex justify-between border-b py-1 last:border-0">
                                <span>{formatMoney(h.baseSalary)}</span>
                                <span className="text-muted-foreground">từ {formatDate(h.effectiveFrom)}</span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={() => { reset(); onClose() }} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Đóng</button>
                    <button type="submit" disabled={setSalary.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">Lưu</button>
                </div>
            </form>
        </Modal>
    )
}
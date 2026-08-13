import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Modal } from '@/shared/components/Modal'
import { useAddPayrollItem } from '../hooks/useAddPayrollItem'
import { schema, type Values } from '../schemas/payroll.schema'

const inputCls = 'mt-1 w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'
export const AddAdjustmentDialog = ({ payrollId, open, onClose }: { payrollId: string; open: boolean; onClose: () => void }) => {
    const add = useAddPayrollItem(payrollId)
    const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
        resolver: zodResolver(schema), defaultValues: { type: 'BONUS', amount: 0, note: '' },
    })
    const onSubmit = (v: Values) => add.mutate({ ...v, note: v.note || undefined }, {
        onSuccess: () => { toast.success('Đã thêm khoản'); reset(); onClose() },
        onError: (e) => toast.error(e.message ?? 'Thêm thất bại'),
    })
    return (
        <Modal open={open} onClose={onClose} title="Thêm thưởng / phạt / phụ cấp">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                <div>
                    <label className="text-sm font-medium">Loại *</label>
                    <select {...register('type')} className={`${inputCls} bg-background`}>
                        <option value="BONUS">Thưởng</option>
                        <option value="ALLOWANCE">Phụ cấp</option>
                        <option value="PENALTY">Phạt / Trừ</option>
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium">Số tiền (đ) *</label>
                    <input type="number" {...register('amount', { valueAsNumber: true })} className={inputCls} />
                    {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
                </div>
                <div>
                    <label className="text-sm font-medium">Lý do</label>
                    <input {...register('note')} placeholder="Thưởng lễ, phạt vi phạm…" className={inputCls} />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-muted">Huỷ</button>
                    <button type="submit" disabled={add.isPending} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">Thêm</button>
                </div>
            </form>
        </Modal>
    )
}
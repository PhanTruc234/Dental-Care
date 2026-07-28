import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { patientFormSchema, type PatientFormValues } from '../schemas/patient.schema'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

type Props = {
  defaultValues?: Partial<PatientFormValues>
  onSubmit: (values: PatientFormValues) => void
  submitting?: boolean
  submitLabel?: string
  onCancel?: () => void
}

export function PatientForm({ defaultValues, onSubmit, submitting, submitLabel = 'Lưu', onCancel }: Props) {
  const { register, handleSubmit, formState: { errors }, } = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: { gender: 'UNKNOWN', ...defaultValues },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="text-sm font-medium">Họ và tên *</label>
        <input {...register('fullName')} placeholder="Nguyễn Thị Hoa" className={inputCls} />
        {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
      </div>

      <div>
        <label className="text-sm font-medium">Số điện thoại</label>
        <input {...register('phone')} placeholder="0912345678" className={inputCls} />
        {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">CCCD</label>
        <input {...register('citizenId')} placeholder="012345678901" className={inputCls} />
        {errors.citizenId && <p className="text-xs text-destructive">{errors.citizenId.message}</p>}
      </div>

      <div>
        <label className="text-sm font-medium">Giới tính</label>
        <select {...register('gender')} className={`${inputCls} bg-background`}>
          <option value="UNKNOWN">Không rõ</option>
          <option value="MALE">Nam</option>
          <option value="FEMALE">Nữ</option>
          <option value="OTHER">Khác</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Ngày sinh</label>
        <input type="date" {...register('dob')} className={inputCls} />
      </div>

      <div className="sm:col-span-2">
        <label className="text-sm font-medium">Địa chỉ</label>
        <input {...register('address')} className={inputCls} />
        {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="text-sm font-medium">Dị ứng thuốc</label>
        <textarea rows={2} {...register('allergy')} placeholder="VD: Penicillin, Paracetamol…" className={inputCls} />
        {errors.allergy && <p className="text-xs text-destructive">{errors.allergy.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="text-sm font-medium">Ghi chú (bệnh nền, tiền sử)</label>
        <textarea rows={2} {...register('note')} className={inputCls} />
        {errors.note && <p className="text-xs text-destructive">{errors.note.message}</p>}
      </div>

      <div className="flex gap-2 sm:col-span-2">
        <button
          disabled={submitting}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Đang lưu…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border px-5 py-2 text-sm transition hover:bg-muted">
            Huỷ
          </button>
        )}
      </div>
    </form>
  )
}

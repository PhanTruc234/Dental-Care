import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ROLE_LABELS } from '@/shared/constants/roles'
import { staffFormSchema, type StaffFormValues } from '../schemas/staff.schema'
import { STAFF_STATUS_LABELS, STAFF_STATUSES } from '../types'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'
const disabledCls = 'disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground'
const STAFF_ROLES = ['DENTIST', 'RECEPTIONIST', 'ASSISTANT', 'ADMIN'] as const

type Props = {
  isEdit?: boolean
  defaultValues?: Partial<StaffFormValues>
  onSubmit: (values: StaffFormValues) => void
  submitting?: boolean
  submitLabel?: string
  onCancel?: () => void
}

export function StaffForm({ isEdit = false, defaultValues, onSubmit, submitting, submitLabel = 'Lưu', onCancel }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffFormValues>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: {
      isEdit,
      role: 'DENTIST',
      gender: 'UNKNOWN',
      status: 'ACTIVE',
      email: '',
      password: '',
      fullName: '',
      phone: '',
      citizenId: '',
      dob: '',
      address: '',
      hireDate: '',
      ...defaultValues,
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="text-sm font-medium">Họ và tên *</label>
        <input {...register('fullName')} placeholder="BS. Nguyễn Văn A" className={inputCls} />
        {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
      </div>

      <div>
        <label className="text-sm font-medium">Email đăng nhập *</label>
        <input {...register('email')} disabled={isEdit} placeholder="bacsi@dentalcare.vn" className={`${inputCls} ${disabledCls}`} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      {!isEdit && (
        <div>
          <label className="text-sm font-medium">Mật khẩu tạm *</label>
          <input type="text" {...register('password')} placeholder="TempPass@1" className={inputCls} />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>
      )}

      <div>
        <label className="text-sm font-medium">Vai trò *</label>
        <select {...register('role')} className={`${inputCls} bg-background ${disabledCls}`}>
          {STAFF_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Giới tính *</label>
        <select {...register('gender')} className={`${inputCls} bg-background`}>
          <option value="UNKNOWN">Không rõ</option>
          <option value="MALE">Nam</option>
          <option value="FEMALE">Nữ</option>
          <option value="OTHER">Khác</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Trạng thái</label>
        <select {...register('status')} className={`${inputCls} bg-background`}>
          {Object.values(STAFF_STATUSES).map((s) => (
            <option key={s} value={s}>
              {STAFF_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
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
        <label className="text-sm font-medium">Ngày sinh</label>
        <input type="date" {...register('dob')} className={inputCls} />
      </div>
      <div>
        <label className="text-sm font-medium">Ngày vào làm</label>
        <input type="date" {...register('hireDate')} className={inputCls} />
      </div>

      <div className="sm:col-span-2">
        <label className="text-sm font-medium">Địa chỉ</label>
        <input {...register('address')} className={inputCls} />
      </div>

      {!isEdit && (
        <p className="text-xs text-muted-foreground sm:col-span-2">
          Nhân viên đăng nhập bằng email + mật khẩu tạm này, nên đổi mật khẩu sau lần đầu.
        </p>
      )}

      <div className="flex justify-end gap-2 sm:col-span-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border px-5 py-2 text-sm transition hover:bg-muted">
            Huỷ
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Đang lưu…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

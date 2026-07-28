import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { registerSchema, type RegisterValues } from '../schemas/register.schema'
import { useRegister } from '../hooks/useRegister'
import { GoogleButton } from './GoogleButton'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function RegisterForm() {
  const registerMut = useRegister()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  return (
    <form
      onSubmit={handleSubmit((v) =>
        registerMut.mutate({
          fullName: v.fullName,
          email: v.email,
          password: v.password,
          phone: v.phone ? v.phone : undefined,
        }),
      )}
      className="space-y-4"
    >
      <div className="space-y-1">
        <label className="text-sm font-medium">Họ và tên</label>
        <input {...register('fullName')} placeholder="Nguyễn Văn A" className={inputCls} />
        {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Email</label>
        <input {...register('email')} placeholder="ban@gmail.com" className={inputCls} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Số điện thoại (tuỳ chọn)</label>
        <input {...register('phone')} placeholder="0912345678" className={inputCls} />
        {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Mật khẩu</label>
        <input type="password" {...register('password')} className={inputCls} />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Nhập lại mật khẩu</label>
        <input type="password" {...register('confirmPassword')} className={inputCls} />
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      <button
        disabled={registerMut.isPending}
        className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {registerMut.isPending ? 'Đang đăng ký...' : 'Đăng ký'}
      </button>

      <div className="relative py-1 text-center">
        <span className="absolute inset-x-0 top-1/2 border-t" />
        <span className="relative bg-card px-2 text-xs text-muted-foreground">hoặc</span>
      </div>

      <div className="flex justify-center">
        <GoogleButton />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  )
}

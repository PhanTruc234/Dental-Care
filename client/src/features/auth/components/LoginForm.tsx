import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { loginSchema, type LoginValues } from '../schemas/login.schema'
import { useLogin } from '../hooks/useLogin'
import { GoogleButton } from './GoogleButton'

const inputCls = 'w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

export function LoginForm() {
  const login = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  return (
    <form onSubmit={handleSubmit((v) => login.mutate(v))} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium">Email</label>
        <input {...register('email')} placeholder="admin@dentalcare.vn" className={inputCls} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Mật khẩu</label>
        <input type="password" {...register('password')} className={inputCls} />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <button
        disabled={login.isPending}
        className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {login.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>

      <div className="relative py-1 text-center">
        <span className="absolute inset-x-0 top-1/2 border-t" />
        <span className="relative bg-card px-2 text-xs text-muted-foreground">hoặc</span>
      </div>

      <div className="flex justify-center">
        <GoogleButton />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-medium text-primary hover:underline">
          Đăng ký
        </Link>
      </p>
    </form>
  )
}

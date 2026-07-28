import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'
import { RegisterForm } from '../components/RegisterForm'

export default function RegisterPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-muted/40 p-4">
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-sm">
        <Link to="/" className="mb-5 flex flex-col items-center gap-1">
          <Logo className="h-12 w-12" />
          <span className="text-xl font-bold text-primary">DentalCare</span>
          <span className="text-xs text-muted-foreground">Tạo tài khoản bệnh nhân</span>
        </Link>
        <RegisterForm />
      </div>
    </div>
  )
}

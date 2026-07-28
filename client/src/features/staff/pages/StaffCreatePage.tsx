import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { StaffForm } from '../components/StaffForm'
import { createValuesToPayload } from '../schemas/staff.schema'
import { useCreateStaff } from '../hooks/useCreateStaff'

export default function StaffCreatePage() {
    const create = useCreateStaff()
    const navigate = useNavigate()

    return (
        <div className="mx-auto max-w-2xl space-y-5">
            <button
                onClick={() => navigate('/admin/staff')}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" /> Quay lại danh sách
            </button>
            <h1 className="text-2xl font-bold">Thêm nhân viên</h1>

            <div className="rounded-xl border bg-card p-6">
                <StaffForm
                    submitting={create.isPending}
                    submitLabel="Tạo tài khoản"
                    onSubmit={(v) =>
                        create.mutate(createValuesToPayload(v), {
                            onSuccess: () => {
                                toast.success('Đã tạo tài khoản nhân viên')
                                navigate('/admin/staff')
                            },
                            onError: (err) => toast.error(err.message ?? 'Tạo nhân viên thất bại (email có thể đã tồn tại)'),
                        })
                    }
                    onCancel={() => navigate('/admin/staff')}
                />
            </div>
        </div>
    )
}

import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { useStaff } from '../hooks/useStaff'
import { useUpdateStaff } from '../hooks/useUpdateStaff'
import { StaffForm } from '../components/StaffForm'
import { updateValuesToPayload, type StaffFormValues } from '../schemas/staff.schema'

export const StaffEditPage = () => {
    const { staffId = '' } = useParams()
    const navigate = useNavigate()
    const { data: staff, isLoading, isError } = useStaff(staffId)
    const update = useUpdateStaff(staffId)

    if (isLoading) return <div className="p-10 text-center text-sm text-muted-foreground">Đang tải…</div>
    if (isError || !staff)
        return <div className="p-10 text-center text-sm text-destructive">Không tìm thấy nhân sự.</div>

    const defaults: Partial<StaffFormValues> = {
        fullName: staff.fullName,
        email: staff.email,
        role: staff.role as StaffFormValues['role'],
        status: staff.status,
        gender: staff.gender,
        phone: staff.phone ?? '',
        citizenId: staff.citizenId ?? '',
        dob: staff.dob ? staff.dob.slice(0, 10) : '',
        hireDate: staff.hireDate ? staff.hireDate.slice(0, 10) : '',
        address: staff.address ?? '',
    }

    return (
        <div className="mx-auto max-w-2xl space-y-5">
            <button
                onClick={() => navigate('/admin/staff')}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" /> Quay lại
            </button>
            <h1 className="text-2xl font-bold">
                Sửa nhân sự <span className="text-primary">{staff.employeeCode}</span>
            </h1>

            <div className="rounded-xl border bg-card p-6">
                <StaffForm
                    isEdit
                    defaultValues={defaults}
                    submitting={update.isPending}
                    submitLabel="Lưu thay đổi"
                    onSubmit={(v) =>
                        update.mutate(updateValuesToPayload(v), {
                            onSuccess: () => {
                                toast.success('Đã cập nhật nhân sự')
                                navigate('/admin/staff')
                            },
                            onError: (err) => toast.error(err.message ?? 'Cập nhật thất bại'),
                        })
                    }
                    onCancel={() => navigate('/admin/staff')}
                />
            </div>
        </div>
    )
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { StaffDetail, StaffError, UpdateStaffPayload } from '../types'
import { patientKeys } from '@/features/patients/api/patient.keys'
import { updateStaff } from '../api/staff.api'
export const useUpdateStaff = (id: string) => {
    const qc = useQueryClient()
    return useMutation<StaffDetail, StaffError, UpdateStaffPayload>({
        mutationFn: (body) => updateStaff(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: patientKeys.all })
            qc.invalidateQueries({ queryKey: patientKeys.detail(id) })
        },
    })
}

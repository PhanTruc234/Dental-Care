import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { StaffDetail, StaffError, UpdateStaffPayload } from '../types'
import { updateStaff } from '../api/staff.api'
import { staffKeys } from '../api/staff.keys'

export const useUpdateStaff = (id: string) => {
    const qc = useQueryClient()
    return useMutation<StaffDetail, StaffError, UpdateStaffPayload>({
        mutationFn: (body) => updateStaff(id, body),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: staffKeys.all })
            qc.invalidateQueries({ queryKey: staffKeys.detail(id) })
        },
    })
}

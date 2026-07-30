import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createStaff } from '../api/staff.api'
import { staffKeys } from '../api/staff.keys'
import type { CreateStaffPayload, StaffError, StaffListItem } from '../types'

export const useCreateStaff = () => {
  const qc = useQueryClient()
  return useMutation<StaffListItem, StaffError, CreateStaffPayload>({
    mutationFn: (body) => createStaff(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: staffKeys.all }),
  })
}

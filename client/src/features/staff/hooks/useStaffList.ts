import { useQuery } from '@tanstack/react-query'
import { listStaff } from '../api/staff.api'
import type { ListStaffParams } from '../types'
export const useStaffList = (params: ListStaffParams = {}, enabled = true) =>
  useQuery({
    queryKey: ['staff', 'list', params],
    queryFn: () => listStaff({ limit: 100, ...params }),
    enabled,
    staleTime: 5 * 60_000,
  })

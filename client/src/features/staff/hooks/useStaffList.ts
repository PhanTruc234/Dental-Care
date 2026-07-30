import { useQuery } from '@tanstack/react-query'
import { listStaff } from '../api/staff.api'
import { staffKeys } from '../api/staff.keys'
import type { ListStaffParams } from '../types'

export const useStaffList = (params: ListStaffParams = {}, enabled = true) =>
  useQuery({
    queryKey: staffKeys.list(params),
    queryFn: () => listStaff({ limit: 100, ...params }),
    enabled,
    staleTime: 5 * 60_000,
  })

import { useQuery } from '@tanstack/react-query'
import { staffKeys } from '../api/staff.keys'
import { getStaff } from '../api/staff.api'

export const useStaff = (id: string) =>
    useQuery({
        queryKey: staffKeys.detail(id),
        queryFn: () => getStaff(id),
        enabled: !!id,
    })

import { useQuery } from '@tanstack/react-query'
import { getRecord } from '../api/treatment.api'
import { treatmentKeys } from '../api/treatment.keys'

export const useRecord = (id: string) =>
  useQuery({
    queryKey: treatmentKeys.detail(id),
    queryFn: () => getRecord(id),
    enabled: !!id,
  })

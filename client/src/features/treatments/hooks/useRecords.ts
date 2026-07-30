import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listRecords } from '../api/treatment.api'
import { treatmentKeys } from '../api/treatment.keys'
import type { ListRecordsParams } from '../types'

export const useRecords = (params: ListRecordsParams) =>
  useQuery({
    queryKey: treatmentKeys.list(params),
    queryFn: () => listRecords(params),
    placeholderData: keepPreviousData,
  })

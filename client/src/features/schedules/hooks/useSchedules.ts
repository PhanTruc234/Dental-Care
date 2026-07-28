import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listSchedules } from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type { ListSchedulesParams } from '../types'

export const useSchedules = (params: ListSchedulesParams) =>
  useQuery({
    queryKey: scheduleKeys.list(params),
    queryFn: () => listSchedules(params),
    enabled: !!params.from && !!params.to,
    placeholderData: keepPreviousData,
  })

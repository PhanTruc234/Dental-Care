import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bulkCreateSchedules } from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type { BulkResult, BulkSchedulePayload, ScheduleError } from '../types'

export const useBulkCreateSchedules = () => {
  const queryClient = useQueryClient()

  return useMutation<BulkResult, ScheduleError, BulkSchedulePayload>({
    mutationFn: bulkCreateSchedules,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  })
}

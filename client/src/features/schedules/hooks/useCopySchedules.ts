import { useMutation, useQueryClient } from '@tanstack/react-query'
import { copySchedules } from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type { CopyResult, CopySchedulePayload, ScheduleError } from '../types'

export const useCopySchedules = () => {
  const queryClient = useQueryClient()

  return useMutation<CopyResult, ScheduleError, CopySchedulePayload>({
    mutationFn: copySchedules,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  })
}

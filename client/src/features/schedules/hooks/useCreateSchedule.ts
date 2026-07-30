import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createSchedule } from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type { CreateSchedulePayload, ScheduleError, ScheduleItem } from '../types'

export const useCreateSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation<ScheduleItem, ScheduleError, CreateSchedulePayload>({
    mutationFn: createSchedule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  })
}

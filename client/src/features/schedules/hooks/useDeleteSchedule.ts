import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteSchedule } from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type { ScheduleError } from '../types'

export const useDeleteSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation<null, ScheduleError, string>({
    mutationFn: deleteSchedule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateSchedule } from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type { ScheduleError, ScheduleItem, UpdateSchedulePayload } from '../types'

export const useUpdateSchedule = () => {
  const queryClient = useQueryClient()

  return useMutation<
    ScheduleItem,
    ScheduleError,
    { id: string; body: UpdateSchedulePayload }
  >({
    mutationFn: ({ id, body }) => updateSchedule(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scheduleKeys.all }),
  })
}

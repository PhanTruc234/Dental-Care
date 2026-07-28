import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  bulkCreateSchedules,
  copySchedules,
  createSchedule,
  deleteSchedule,
  updateSchedule,
} from '../api/schedule.api'
import { scheduleKeys } from '../api/schedule.keys'
import type {
  BulkResult,
  BulkSchedulePayload,
  CopyResult,
  CopySchedulePayload,
  CreateSchedulePayload,
  ScheduleItem,
  UpdateSchedulePayload,
} from '../types'

export type ScheduleError = { message?: string }

const useInvalidate = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: scheduleKeys.all })
}

export const useCreateSchedule = () => {
  const invalidate = useInvalidate()
  return useMutation<ScheduleItem, ScheduleError, CreateSchedulePayload>({
    mutationFn: (body) => createSchedule(body),
    onSuccess: invalidate,
  })
}

export const useBulkCreateSchedules = () => {
  const invalidate = useInvalidate()
  return useMutation<BulkResult, ScheduleError, BulkSchedulePayload>({
    mutationFn: (body) => bulkCreateSchedules(body),
    onSuccess: invalidate,
  })
}

export const useUpdateSchedule = () => {
  const invalidate = useInvalidate()
  return useMutation<ScheduleItem, ScheduleError, { id: string; body: UpdateSchedulePayload }>({
    mutationFn: ({ id, body }) => updateSchedule(id, body),
    onSuccess: invalidate,
  })
}

export const useDeleteSchedule = () => {
  const invalidate = useInvalidate()
  return useMutation<null, ScheduleError, string>({
    mutationFn: (id) => deleteSchedule(id),
    onSuccess: invalidate,
  })
}

export const useCopySchedules = () => {
  const invalidate = useInvalidate()
  return useMutation<CopyResult, ScheduleError, CopySchedulePayload>({
    mutationFn: (body) => copySchedules(body),
    onSuccess: invalidate,
  })
}

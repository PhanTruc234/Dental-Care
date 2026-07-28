import type { ListSchedulesParams } from '../types'

export const scheduleKeys = {
  all: ['schedules'] as const,
  list: (params: ListSchedulesParams) => ['schedules', 'list', params] as const,
}

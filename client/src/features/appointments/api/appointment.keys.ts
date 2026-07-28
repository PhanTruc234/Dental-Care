import type { ListAppointmentsParams } from '../types'

export const appointmentKeys = {
  all: ['appointments'] as const,
  list: (params: ListAppointmentsParams) => ['appointments', 'list', params] as const,
  detail: (id: string) => ['appointments', 'detail', id] as const,
}

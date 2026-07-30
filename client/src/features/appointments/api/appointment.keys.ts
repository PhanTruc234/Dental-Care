import type { ListAppointmentsParams } from '../types'

export const appointmentKeys = {
  all: ['appointments'] as const,
  list: (params: ListAppointmentsParams) => [...appointmentKeys.all, 'list', params] as const,
  detail: (id: string) => [...appointmentKeys.all, 'detail', id] as const,
  slots: (dentistId: string, date: string, duration: number) =>
    [...appointmentKeys.all, 'slots', dentistId, date, duration] as const,
}

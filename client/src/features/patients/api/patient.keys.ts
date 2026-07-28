import type { ListPatientsParams } from '../types'

export const patientKeys = {
  all: ['patients'] as const,
  list: (params: ListPatientsParams) => ['patients', 'list', params] as const,
  detail: (id: string) => ['patients', 'detail', id] as const,
}

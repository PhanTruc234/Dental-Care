import type { ListRecordsParams } from '../types'

export const treatmentKeys = {
  all: ['treatments'] as const,
  list: (params: ListRecordsParams) => [...treatmentKeys.all, 'list', params] as const,
  detail: (treatmentRecordId: string) =>
    [...treatmentKeys.all, 'detail', treatmentRecordId] as const,
}

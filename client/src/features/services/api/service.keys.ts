import type { ListServicesParams } from '../types'

export const serviceKeys = {
  all: ['services'] as const,
  list: (params: ListServicesParams) => [...serviceKeys.all, 'list', params] as const,
}

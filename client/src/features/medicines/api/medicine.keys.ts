import type { ListMedicinesParams } from '../types'

export const medicineKeys = {
  all: ['medicines'] as const,
  list: (params: ListMedicinesParams) => [...medicineKeys.all, 'list', params] as const,
}

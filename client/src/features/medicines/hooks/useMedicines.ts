import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listMedicines } from '../api/medicine.api'
import { medicineKeys } from '../api/medicine.keys'
import type { ListMedicinesParams } from '../types'

export const useMedicines = (params: ListMedicinesParams) =>
  useQuery({
    queryKey: medicineKeys.list(params),
    queryFn: () => listMedicines(params),
    placeholderData: keepPreviousData,
  })

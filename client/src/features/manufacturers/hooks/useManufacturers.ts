import { useQuery } from '@tanstack/react-query'
import { listManufacturers } from '../api/manufacturer.api'
import { manufacturerKeys } from '../api/manufacturer.keys'
import type { ListManufacturersParams } from '../types'

export const useManufacturers = (params?: ListManufacturersParams) =>
  useQuery({
    queryKey: manufacturerKeys.list(params),
    queryFn: () => listManufacturers(params),
    staleTime: 60_000,
  })

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listServices } from '../api/service.api'
import { serviceKeys } from '../api/service.keys'
import type { ListServicesParams } from '../types'

export const useServices = (params: ListServicesParams) =>
  useQuery({
    queryKey: serviceKeys.list(params),
    queryFn: () => listServices(params),
    placeholderData: keepPreviousData,
  })

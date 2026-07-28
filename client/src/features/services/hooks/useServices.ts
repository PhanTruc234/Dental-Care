import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createService, listServices, updateService } from '../api/service.api'
import type { ListServicesParams, ServiceItem, ServicePayload, SvcError } from '../types'

export const useServices = (params: ListServicesParams) =>
  useQuery({ queryKey: ['services', params], queryFn: () => listServices(params), placeholderData: keepPreviousData })

const useInvalidate = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['services'] })
}
export const useCreateService = () => {
  const invalidate = useInvalidate()
  return useMutation<ServiceItem, SvcError, ServicePayload>({ mutationFn: createService, onSuccess: invalidate })
}
export const useUpdateService = (id: string) => {
  const invalidate = useInvalidate()
  return useMutation<ServiceItem, SvcError, ServicePayload>({ mutationFn: (b) => updateService(id, b), onSuccess: invalidate })
}
export const useToggleService = () => {
  const invalidate = useInvalidate()
  return useMutation<ServiceItem, SvcError, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) => updateService(id, { isActive }),
    onSuccess: invalidate,
  })
}

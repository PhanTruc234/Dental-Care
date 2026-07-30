import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateService } from '../api/service.api'
import { serviceKeys } from '../api/service.keys'
import type { ServiceItem, SvcError } from '../types'

export const useToggleService = () => {
  const queryClient = useQueryClient()

  return useMutation<ServiceItem, SvcError, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) => updateService(id, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  })
}

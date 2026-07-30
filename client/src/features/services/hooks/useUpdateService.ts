import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateService } from '../api/service.api'
import { serviceKeys } from '../api/service.keys'
import type { ServiceItem, ServicePayload, SvcError } from '../types'

export const useUpdateService = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<ServiceItem, SvcError, ServicePayload>({
    mutationFn: (body) => updateService(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  })
}

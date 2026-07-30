import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createService } from '../api/service.api'
import { serviceKeys } from '../api/service.keys'
import type { ServiceItem, ServicePayload, SvcError } from '../types'

export const useCreateService = () => {
  const queryClient = useQueryClient()

  return useMutation<ServiceItem, SvcError, ServicePayload>({
    mutationFn: createService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceKeys.all }),
  })
}

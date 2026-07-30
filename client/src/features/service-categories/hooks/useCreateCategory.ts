import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createCategory } from '../api/category.api'
import { categoryKeys } from '../api/category.keys'
import type { CatError, CategoryPayload, ServiceCategory } from '../types'

export const useCreateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation<ServiceCategory, CatError, CategoryPayload>({
    mutationFn: createCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  })
}

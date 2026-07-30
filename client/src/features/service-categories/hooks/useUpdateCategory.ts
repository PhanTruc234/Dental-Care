import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateCategory } from '../api/category.api'
import { categoryKeys } from '../api/category.keys'
import type { CatError, CategoryPayload, ServiceCategory } from '../types'

export const useUpdateCategory = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<ServiceCategory, CatError, CategoryPayload>({
    mutationFn: (body) => updateCategory(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  })
}

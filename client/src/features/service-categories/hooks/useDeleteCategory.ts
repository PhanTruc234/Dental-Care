import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteCategory } from '../api/category.api'
import { categoryKeys } from '../api/category.keys'
import type { CatError } from '../types'

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()

  return useMutation<null, CatError, string>({
    mutationFn: deleteCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  })
}

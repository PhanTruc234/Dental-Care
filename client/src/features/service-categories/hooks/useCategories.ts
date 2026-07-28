import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createCategory, deleteCategory, listCategories, updateCategory } from '../api/category.api'
import type { CatError, CategoryPayload, ServiceCategory } from '../types'

export const useCategories = (search?: string) =>
  useQuery({ queryKey: ['service-categories', search ?? ''], queryFn: () => listCategories(search), staleTime: 60_000 })

const useInvalidate = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['service-categories'] })
}

export const useCreateCategory = () => {
  const invalidate = useInvalidate()
  return useMutation<ServiceCategory, CatError, CategoryPayload>({ mutationFn: createCategory, onSuccess: invalidate })
}
export const useUpdateCategory = (id: string) => {
  const invalidate = useInvalidate()
  return useMutation<ServiceCategory, CatError, CategoryPayload>({ mutationFn: (b) => updateCategory(id, b), onSuccess: invalidate })
}
export const useDeleteCategory = () => {
  const invalidate = useInvalidate()
  return useMutation<null, CatError, string>({ mutationFn: deleteCategory, onSuccess: invalidate })
}

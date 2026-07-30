import { useQuery } from '@tanstack/react-query'
import { listCategories } from '../api/category.api'
import { categoryKeys } from '../api/category.keys'

export const useCategories = (search?: string) =>
  useQuery({
    queryKey: categoryKeys.list(search),
    queryFn: () => listCategories(search),
    staleTime: 60_000,
  })

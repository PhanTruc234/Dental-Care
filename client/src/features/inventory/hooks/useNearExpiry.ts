import { useQuery } from '@tanstack/react-query'
import { getNearExpiry } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'

export const useNearExpiry = (days: number) =>
  useQuery({
    queryKey: inventoryKeys.nearExpiry(days),
    queryFn: () => getNearExpiry(days),
  })

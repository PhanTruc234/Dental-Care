import { useQuery } from '@tanstack/react-query'
import { getLowStock } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'

export const useLowStock = () =>
  useQuery({
    queryKey: inventoryKeys.lowStock(),
    queryFn: getLowStock,
  })

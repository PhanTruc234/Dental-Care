import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { adjustStock } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'
import type { AdjustPayload, InvError } from '../types'

export const useAdjustStock = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, InvError, AdjustPayload>({
    mutationFn: adjustStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

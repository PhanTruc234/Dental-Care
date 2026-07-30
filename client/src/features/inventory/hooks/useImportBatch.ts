import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { importBatch } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'
import type { ImportPayload, InvError } from '../types'

export const useImportBatch = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, InvError, ImportPayload>({
    mutationFn: importBatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { exportStock } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'
import type { ExportPayload, InvError } from '../types'

export const useExportStock = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, InvError, ExportPayload>({
    mutationFn: exportStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

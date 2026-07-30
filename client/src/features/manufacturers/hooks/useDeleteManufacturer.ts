import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { deleteManufacturer } from '../api/manufacturer.api'
import { manufacturerKeys } from '../api/manufacturer.keys'
import type { ManufacturerError } from '../types'

export const useDeleteManufacturer = () => {
  const queryClient = useQueryClient()

  return useMutation<null, ManufacturerError, string>({
    mutationFn: deleteManufacturer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: manufacturerKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

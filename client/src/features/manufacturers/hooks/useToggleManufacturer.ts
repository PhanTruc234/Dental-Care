import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { updateManufacturer } from '../api/manufacturer.api'
import { manufacturerKeys } from '../api/manufacturer.keys'
import type { Manufacturer, ManufacturerError } from '../types'

export const useToggleManufacturer = () => {
  const queryClient = useQueryClient()

  return useMutation<Manufacturer, ManufacturerError, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) => updateManufacturer(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: manufacturerKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { updateManufacturer } from '../api/manufacturer.api'
import { manufacturerKeys } from '../api/manufacturer.keys'
import type { Manufacturer, ManufacturerError, ManufacturerPayload } from '../types'

export const useUpdateManufacturer = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<Manufacturer, ManufacturerError, ManufacturerPayload>({
    mutationFn: (body) => updateManufacturer(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: manufacturerKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

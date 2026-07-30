import { useMutation, useQueryClient } from '@tanstack/react-query'
import { medicineKeys } from '@/features/medicines/api/medicine.keys'
import { createManufacturer } from '../api/manufacturer.api'
import { manufacturerKeys } from '../api/manufacturer.keys'
import type { Manufacturer, ManufacturerError, ManufacturerPayload } from '../types'

export const useCreateManufacturer = () => {
  const queryClient = useQueryClient()

  return useMutation<Manufacturer, ManufacturerError, ManufacturerPayload>({
    mutationFn: createManufacturer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: manufacturerKeys.all })
      queryClient.invalidateQueries({ queryKey: medicineKeys.all })
    },
  })
}

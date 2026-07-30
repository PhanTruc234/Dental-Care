import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createMedicine } from '../api/medicine.api'
import { medicineKeys } from '../api/medicine.keys'
import type { MedError, MedicineItem, MedicinePayload } from '../types'

export const useCreateMedicine = () => {
  const queryClient = useQueryClient()

  return useMutation<MedicineItem, MedError, MedicinePayload>({
    mutationFn: createMedicine,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: medicineKeys.all }),
  })
}

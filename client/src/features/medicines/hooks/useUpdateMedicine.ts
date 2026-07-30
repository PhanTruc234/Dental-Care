import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateMedicine } from '../api/medicine.api'
import { medicineKeys } from '../api/medicine.keys'
import type { MedError, MedicineItem, MedicinePayload } from '../types'

export const useUpdateMedicine = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation<MedicineItem, MedError, MedicinePayload>({
    mutationFn: (body) => updateMedicine(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: medicineKeys.all }),
  })
}

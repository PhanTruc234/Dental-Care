import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateMedicine } from '../api/medicine.api'
import { medicineKeys } from '../api/medicine.keys'
import type { MedError, MedicineItem } from '../types'

export const useToggleMedicine = () => {
  const queryClient = useQueryClient()

  return useMutation<MedicineItem, MedError, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) => updateMedicine(id, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: medicineKeys.all }),
  })
}

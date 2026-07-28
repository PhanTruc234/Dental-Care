import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createMedicine, listMedicines, updateMedicine } from '../api/medicine.api'
import type { ListMedicinesParams, MedError, MedicineItem, MedicinePayload } from '../types'

export const useMedicines = (params: ListMedicinesParams) =>
  useQuery({ queryKey: ['medicines', params], queryFn: () => listMedicines(params), placeholderData: keepPreviousData })


const useInvalidate = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['medicines'] })
}
export const useCreateMedicine = () => {
  const invalidate = useInvalidate()
  return useMutation<MedicineItem, MedError, MedicinePayload>({ mutationFn: createMedicine, onSuccess: invalidate })
}
export const useUpdateMedicine = (id: string) => {
  const invalidate = useInvalidate()
  return useMutation<MedicineItem, MedError, MedicinePayload>({ mutationFn: (b) => updateMedicine(id, b), onSuccess: invalidate })
}
export const useToggleMedicine = () => {
  const invalidate = useInvalidate()
  return useMutation<MedicineItem, MedError, { id: string; isActive: boolean }>({
    mutationFn: ({ id, isActive }) => updateMedicine(id, { isActive }),
    onSuccess: invalidate,
  })
}

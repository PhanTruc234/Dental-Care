import { useQuery } from '@tanstack/react-query'
import { getMedicineStock } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'

export const useMedicineStock = (medicineId: string) =>
  useQuery({
    queryKey: inventoryKeys.medicineStock(medicineId),
    queryFn: () => getMedicineStock(medicineId),
    enabled: !!medicineId,
  })

import type { TxParams } from '../types'

export const inventoryKeys = {
  all: ['inventory'] as const,
  lowStock: () => [...inventoryKeys.all, 'low-stock'] as const,
  nearExpiry: (days: number) => [...inventoryKeys.all, 'near-expiry', days] as const,
  transactions: (params: TxParams) => [...inventoryKeys.all, 'transactions', params] as const,
  medicineStock: (medicineId: string) =>
    [...inventoryKeys.all, 'medicine-stock', medicineId] as const,
}

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adjustStock, exportStock, getLowStock, getMedicineStock, getNearExpiry, getTransactions, importBatch,
} from '../api/inventory.api'
import type { AdjustPayload, ExportPayload, ImportPayload, InvError, TxParams } from '../types'

export const useLowStock = () => useQuery({ queryKey: ['inv', 'low-stock'], queryFn: getLowStock })
export const useNearExpiry = (days: number) => useQuery({ queryKey: ['inv', 'near-expiry', days], queryFn: () => getNearExpiry(days) })
export const useTransactions = (params: TxParams) =>
  useQuery({ queryKey: ['inv', 'tx', params], queryFn: () => getTransactions(params), placeholderData: keepPreviousData })
export const useMedicineStock = (medicineId: string) =>
  useQuery({ queryKey: ['inv', 'stock', medicineId], queryFn: () => getMedicineStock(medicineId), enabled: !!medicineId })

const useInvalidate = () => {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: ['inv'] })
    qc.invalidateQueries({ queryKey: ['medicines'] })
  }
}
export const useImportBatch = () => {
  const invalidate = useInvalidate()
  return useMutation<unknown, InvError, ImportPayload>({ mutationFn: importBatch, onSuccess: invalidate })
}
export const useExportStock = () => {
  const invalidate = useInvalidate()
  return useMutation<unknown, InvError, ExportPayload>({ mutationFn: exportStock, onSuccess: invalidate })
}
export const useAdjustStock = () => {
  const invalidate = useInvalidate()
  return useMutation<unknown, InvError, AdjustPayload>({ mutationFn: adjustStock, onSuccess: invalidate })
}

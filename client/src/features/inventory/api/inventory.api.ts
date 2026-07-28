import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type {
  AdjustPayload, Batch, ExportPayload, ImportPayload, LowStockItem,
  MedicineStock, NearExpiryItem, StockTx, TxParams,
} from '../types'

const BASE = ENDPOINTS.INVENTORY

export const getLowStock = async () => {
  const res = await axiosClient.get<Envelope<LowStockItem[]>>(`${BASE}/low-stock`)
  return res.data.data
}
export const getNearExpiry = async (days: number) => {
  const res = await axiosClient.get<Envelope<NearExpiryItem[]>>(`${BASE}/near-expiry`, { params: { days } })
  return res.data.data
}
export const getTransactions = async (params: TxParams) => {
  const res = await axiosClient.get<Envelope<Paged<StockTx>>>(`${BASE}/transactions`, { params })
  return res.data.data
}
export const getMedicineStock = async (medicineId: string) => {
  const res = await axiosClient.get<Envelope<MedicineStock>>(`${BASE}/medicines/${medicineId}`)
  return res.data.data
}
export const importBatch = async (body: ImportPayload) => {
  const res = await axiosClient.post<Envelope<Batch>>(`${BASE}/import`, body)
  return res.data.data
}
export const exportStock = async (body: ExportPayload) => {
  const res = await axiosClient.post<Envelope<unknown>>(`${BASE}/export`, body)
  return res.data.data
}
export const adjustStock = async (body: AdjustPayload) => {
  const res = await axiosClient.post<Envelope<Batch>>(`${BASE}/adjust`, body)
  return res.data.data
}

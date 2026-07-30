import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getTransactions } from '../api/inventory.api'
import { inventoryKeys } from '../api/inventory.keys'
import type { TxParams } from '../types'

export const useTransactions = (params: TxParams) =>
  useQuery({
    queryKey: inventoryKeys.transactions(params),
    queryFn: () => getTransactions(params),
    placeholderData: keepPreviousData,
  })

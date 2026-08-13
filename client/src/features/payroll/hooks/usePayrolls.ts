import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listPayrolls } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { ListPayrollsParams } from '../types'

export const usePayrolls = (params: ListPayrollsParams) =>
    useQuery({
        queryKey: payrollKeys.list(params),
        queryFn: () => listPayrolls(params),
        placeholderData: keepPreviousData,
    })
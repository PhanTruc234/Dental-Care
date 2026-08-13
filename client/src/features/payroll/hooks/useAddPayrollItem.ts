import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addPayrollItem } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { AddItemPayload, PayrollDetail, PayrollError } from '../types'

export const useAddPayrollItem = (id: string) => {
    const queryClient = useQueryClient()
    return useMutation<PayrollDetail, PayrollError, AddItemPayload>({
        mutationFn: (body) => addPayrollItem(id, body),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: payrollKeys.all }),
    })
}
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { removePayrollItem } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { PayrollDetail, PayrollError } from '../types'

export const useRemovePayrollItem = (id: string) => {
    const queryClient = useQueryClient()
    return useMutation<PayrollDetail, PayrollError, string>({
        mutationFn: (itemId) => removePayrollItem(id, itemId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: payrollKeys.all }),
    })
}
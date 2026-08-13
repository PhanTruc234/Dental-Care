import { useMutation, useQueryClient } from '@tanstack/react-query'
import { payPayroll } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { PayrollDetail, PayrollError } from '../types'

export const usePayPayroll = () => {
    const queryClient = useQueryClient()
    return useMutation<PayrollDetail, PayrollError, string>({
        mutationFn: payPayroll,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: payrollKeys.all }),
    })
}
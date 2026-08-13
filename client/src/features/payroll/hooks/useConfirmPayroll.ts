import { useMutation, useQueryClient } from '@tanstack/react-query'
import { confirmPayroll } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { PayrollDetail, PayrollError } from '../types'

export const useConfirmPayroll = () => {
    const queryClient = useQueryClient()
    return useMutation<PayrollDetail, PayrollError, string>({
        mutationFn: confirmPayroll,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: payrollKeys.all }),
    })
}
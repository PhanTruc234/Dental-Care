import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelPayroll } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { PayrollDetail, PayrollError } from '../types'

export const useCancelPayroll = () => {
    const queryClient = useQueryClient()
    return useMutation<PayrollDetail, PayrollError, { id: string; reason?: string }>({
        mutationFn: ({ id, reason }) => cancelPayroll(id, reason),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: payrollKeys.all }),
    })
}
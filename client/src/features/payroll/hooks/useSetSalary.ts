import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setSalary } from '../api/payroll.api'
import { payrollKeys } from '../api/payroll.keys'
import type { PayrollError, SalaryItem, SetSalaryPayload } from '../types'

export const useSetSalary = () => {
    const queryClient = useQueryClient()
    return useMutation<SalaryItem, PayrollError, SetSalaryPayload>({
        mutationFn: setSalary,
        onSuccess: (_data, vars) => queryClient.invalidateQueries({ queryKey: payrollKeys.salaries(vars.staffId) }),
    })
}
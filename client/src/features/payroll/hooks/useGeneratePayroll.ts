import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { GeneratePayrollPayload, GenerateResult, PayrollError } from "../types"
import { generatePayroll } from "../api/payroll.api"
import { payrollKeys } from "../api/payroll.keys"

export const useGeneratePayroll = () => {
    const queryClient = useQueryClient()
    return useMutation<GenerateResult, PayrollError, GeneratePayrollPayload>({
        mutationFn: generatePayroll,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: payrollKeys.all }),
    })
}
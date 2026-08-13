import { useQuery } from "@tanstack/react-query"
import { payrollKeys } from "../api/payroll.keys"
import { getPayroll } from "../api/payroll.api"

export const usePayroll = (id: string) =>
    useQuery({
        queryKey: payrollKeys.detail(id),
        queryFn: () => getPayroll(id),
        enabled: !!id,
    })

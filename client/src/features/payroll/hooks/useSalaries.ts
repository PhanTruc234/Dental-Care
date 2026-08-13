import { useQuery } from "@tanstack/react-query"
import { payrollKeys } from "../api/payroll.keys"
import { listSalaries } from "../api/payroll.api"

export const useSalaries = (staffId: string, enabled = true) =>
    useQuery({
        queryKey: payrollKeys.salaries(staffId),
        queryFn: () => listSalaries(staffId),
        enabled: enabled && !!staffId,
    })

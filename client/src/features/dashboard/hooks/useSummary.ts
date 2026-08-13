import { useQuery } from "@tanstack/react-query"
import { dashboardKeys } from "../api/dashboard.keys"
import { getSummary } from "../api/dashboard.api"

export const useSummary = (enabled = true) => {
    return useQuery({
        queryKey: dashboardKeys.summary(),
        queryFn: getSummary,
        enabled,
        staleTime: 60_000
    })
}
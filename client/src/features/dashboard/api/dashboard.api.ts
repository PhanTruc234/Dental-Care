import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope } from '@/types/common'
import type { DashboardSummary } from '../type'

export const getSummary = async () => {
    const res = await axiosClient.get<Envelope<DashboardSummary>>(`${ENDPOINTS.DASHBOARD}/summary`)
    return res.data.data
}
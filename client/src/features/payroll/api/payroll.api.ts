// payroll.api.ts
import { axiosClient } from '@/shared/api/axiosClient'
import { ENDPOINTS } from '@/shared/constants/endpoints'
import type { Envelope, Paged } from '@/types/common'
import type {
    AddItemPayload, GeneratePayrollPayload, GenerateResult, ListPayrollsParams,
    PayrollDetail, PayrollListItem, SalaryItem, SetSalaryPayload,
} from '../types'

const BASE = ENDPOINTS.PAYROLLS

export const listPayrolls = async (params: ListPayrollsParams) => {
    const res = await axiosClient.get<Envelope<Paged<PayrollListItem>>>(BASE, { params })
    return res.data.data
}
export const getPayroll = async (id: string) => {
    const res = await axiosClient.get<Envelope<PayrollDetail>>(`${BASE}/${id}`)
    return res.data.data
}
export const generatePayroll = async (body: GeneratePayrollPayload) => {
    const res = await axiosClient.post<Envelope<GenerateResult>>(`${BASE}/generate`, body)
    return res.data.data
}
export const addPayrollItem = async (id: string, body: AddItemPayload) => {
    const res = await axiosClient.post<Envelope<PayrollDetail>>(`${BASE}/${id}/items`, body)
    return res.data.data
}
export const removePayrollItem = async (id: string, itemId: string) => {
    const res = await axiosClient.delete<Envelope<PayrollDetail>>(`${BASE}/${id}/items/${itemId}`)
    return res.data.data
}
export const confirmPayroll = async (id: string) => {
    const res = await axiosClient.post<Envelope<PayrollDetail>>(`${BASE}/${id}/confirm`)
    return res.data.data
}
export const payPayroll = async (id: string) => {
    const res = await axiosClient.post<Envelope<PayrollDetail>>(`${BASE}/${id}/pay`)
    return res.data.data
}
export const cancelPayroll = async (id: string, reason?: string) => {
    const res = await axiosClient.post<Envelope<PayrollDetail>>(`${BASE}/${id}/cancel`, { reason })
    return res.data.data
}
export const listSalaries = async (staffId: string) => {
    const res = await axiosClient.get<Envelope<SalaryItem[]>>(`${BASE}/salaries`, { params: { staffId } })
    return res.data.data
}
export const setSalary = async (body: SetSalaryPayload) => {
    const res = await axiosClient.post<Envelope<SalaryItem>>(`${BASE}/salaries`, body)
    return res.data.data
}
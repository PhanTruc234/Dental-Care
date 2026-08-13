import type { ListPayrollsParams } from '../types'
export const payrollKeys = {
    all: ['payrolls'] as const,
    list: (p: ListPayrollsParams) => [...payrollKeys.all, 'list', p] as const,
    detail: (id: string) => [...payrollKeys.all, 'detail', id] as const,
    salaries: (staffId: string) => [...payrollKeys.all, 'salaries', staffId] as const,
}
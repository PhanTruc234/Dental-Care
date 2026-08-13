export const PAYROLL_STATUSES = { DRAFT: 'DRAFT', CONFIRMED: 'CONFIRMED', PAID: 'PAID', CANCELLED: 'CANCELLED' } as const
export type PayrollStatus = (typeof PAYROLL_STATUSES)[keyof typeof PAYROLL_STATUSES]
export const PAYROLL_STATUS_LABELS: Record<PayrollStatus, string> = {
    DRAFT: 'Nháp', CONFIRMED: 'Đã chốt', PAID: 'Đã chi', CANCELLED: 'Đã huỷ',
}
export const PAYROLL_STATUS_BADGES: Record<PayrollStatus, string> = {
    DRAFT: 'bg-muted text-muted-foreground',
    CONFIRMED: 'bg-blue-50 text-blue-600',
    PAID: 'bg-emerald-50 text-emerald-600',
    CANCELLED: 'bg-red-50 text-red-500',
}

export const PAYROLL_ITEM_TYPES = {
    BASE: 'BASE',
    COMMISSION: 'COMMISSION',
    BONUS: 'BONUS',
    PENALTY: 'PENALTY',
    ALLOWANCE: 'ALLOWANCE'
} as const
export type PayrollItemType = (typeof PAYROLL_ITEM_TYPES)[keyof typeof PAYROLL_ITEM_TYPES]
export const ITEM_TYPE_LABELS: Record<PayrollItemType, string> = {
    BASE: 'Lương cơ bản', COMMISSION: 'Hoa hồng', BONUS: 'Thưởng', PENALTY: 'Phạt / Trừ', ALLOWANCE: 'Phụ cấp',
}
export const NEGATIVE_TYPES: PayrollItemType[] = ['PENALTY']
export const SYSTEM_TYPES: PayrollItemType[] = ['BASE', 'COMMISSION']

export type PayrollListItem = {
    payrollId: string;
    staffId: string;
    staffName: string;
    month: number;
    year: number
    baseSalary: number;
    commission: number;
    bonus: number;
    penalty: number;
    totalSalary: number
    status: PayrollStatus; paidAt: string | null
}
export type PayrollItem = {
    payrollItemId: string;
    type: PayrollItemType;
    amount: number;
    note: string | null;
    sourceInvoiceId: string | null
}
export type PayrollDetail = PayrollListItem & {
    employeeCode: string;
    items: PayrollItem[]
}
export type SalaryItem = {
    salaryId: string;
    baseSalary: number;
    effectiveFrom: string
}

export type ListPayrollsParams = {
    page?: number;
    limit?: number;
    month?: number;
    year?: number;
    staffId?: string;
    status?: PayrollStatus
}
export type GeneratePayrollPayload = {
    month: number;
    year: number;
    staffIds?: string[]
}
export type GenerateResult = {
    message: string;
    created: string[];
    skipped: string[]
}
export type AddItemPayload = {
    type: 'BONUS' | 'PENALTY' | 'ALLOWANCE';
    amount: number;
    note?: string
}
export type SetSalaryPayload = {
    staffId: string;
    baseSalary: number;
    effectiveFrom: string
}
export type PayrollError = { message?: string }
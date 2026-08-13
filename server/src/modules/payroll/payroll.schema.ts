import { PayrollItemType, PayrollStatus } from "@/generated/prisma/enums.js";
import { envelope } from "@/shared/openapi/envelope.js";
import { pagedEnvelope, PaginationQuery } from "@/shared/schemas/pagination.schema.js";
import { z } from "zod"
const positiveMoney = z.number().positive("Phải lớn hơn 0").max(9_999_999_999);
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD");

export const SetSalaryBody = z.object({
    staffId: z.string().uuid("staffId không hợp lệ"),
    baseSalary: positiveMoney.openapi({ example: 12_000_000 }),
    effectiveFrom: dateOnly.openapi({ example: "2026-08-01" }),
}).openapi("SetSalaryBody");

export const SalaryQuery = z.object({
    staffId: z.string().uuid("staffId không hợp lệ"),
}).openapi("SalaryQuery");

export const GeneratePayrollBody = z.object({
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(2000).max(2100),
    staffIds: z.array(z.string().uuid()).optional().openapi({ description: "Bỏ trống = toàn bộ nhân viên ACTIVE" }),
}).openapi("GeneratePayrollBody");

export const AddPayrollItemBody = z.object({
    type: z.enum([PayrollItemType.BONUS, PayrollItemType.PENALTY, PayrollItemType.ALLOWANCE]),
    amount: positiveMoney,
    note: z.string().trim().max(300).optional(),
}).openapi("AddPayrollItemBody");

export const CancelPayrollBody = z.object({
    reason: z.string().trim().max(300).optional(),
}).openapi("CancelPayrollBody");

export const PayrollIdParams = z.object({
    payrollId: z.string().uuid("payrollId không hợp lệ"),
}).openapi("PayrollIdParams");

export const PayrollItemIdParams = z.object({
    payrollId: z.string().uuid(),
    itemId: z.string().uuid(),
}).openapi("PayrollItemIdParams");

export const ListPayrollsQuery = PaginationQuery.extend({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    staffId: z.string().uuid().optional(),
    status: z.enum([PayrollStatus.DRAFT, PayrollStatus.CONFIRMED, PayrollStatus.PAID, PayrollStatus.CANCELLED]).optional(),
}).openapi("ListPayrollsQuery");

const PayrollItemView = z.object({
    payrollItemId: z.string(),
    type: z.enum(["BASE", "COMMISSION", "BONUS", "PENALTY", "ALLOWANCE"]),
    amount: z.number(),
    note: z.string().nullable(),
    sourceInvoiceId: z.string().nullable(),
});

const PayrollListItem = z.object({
    payrollId: z.string(), staffId: z.string(), staffName: z.string(),
    month: z.number(), year: z.number(),
    baseSalary: z.number(), commission: z.number(), bonus: z.number(), penalty: z.number(), totalSalary: z.number(),
    status: z.enum(["DRAFT", "CONFIRMED", "PAID", "CANCELLED"]),
    paidAt: z.string().nullable(),
});

const PayrollDetail = PayrollListItem.extend({ items: z.array(PayrollItemView) }).openapi("PayrollDetail");

export const PayrollsResponse = pagedEnvelope(PayrollListItem, "PayrollsResponse");
export const PayrollResponse = envelope(PayrollDetail, "PayrollResponse");
export const SalariesResponse = envelope(
    z.array(z.object({ salaryId: z.string(), baseSalary: z.number(), effectiveFrom: z.string() })),
    "SalariesResponse",
);
export type SalaryQuery = z.infer<typeof SalaryQuery>
export type PayrollIdParams = z.infer<typeof PayrollIdParams>
export type PayrollItemIdParams = z.infer<typeof PayrollItemIdParams>
export type SetSalaryBody = z.infer<typeof SetSalaryBody>;
export type GeneratePayrollBody = z.infer<typeof GeneratePayrollBody>;
export type AddPayrollItemBody = z.infer<typeof AddPayrollItemBody>;
export type CancelPayrollBody = z.infer<typeof CancelPayrollBody>;
export type ListPayrollsQuery = z.infer<typeof ListPayrollsQuery>;
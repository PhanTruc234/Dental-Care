import { InvoiceStatus, PaymentMethod } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD");
const money = z.number().nonnegative("Không được âm").max(9_999_999_999);
const positiveInt = z.number().int().positive().max(1_000_000);
const positiveMoney = z.number().positive("Phải lớn hơn 0").max(9_999_999_999);

export const InvoiceIdParams = z.object({
    invoiceId: z.string().uuid("invoiceId không hợp lệ"),
}).openapi("InvoiceIdParams");

export const CreateFromTreatmentBody = z.object({
    treatmentRecordId: z.string().uuid("treatmentRecordId không hợp lệ"),
    discount: money.default(0).openapi({ example: 0 }),
}).openapi("CreateFromTreatmentBody");

export const CreateRetailBody = z.object({
    patientId: z.string().uuid("patientId không hợp lệ"),
    discount: money.default(0),
    items: z.array(z.object({
        medicineId: z.string().uuid("medicineId không hợp lệ"),
        quantity: positiveInt.openapi({ example: 2 }),
    })).min(1, "Cần ít nhất 1 thuốc"),
}).openapi("CreateRetailBody");

export const RecordPaymentBody = z.object({
    amount: positiveMoney.openapi({ example: 200000 }),
    method: z.enum([PaymentMethod.CASH, PaymentMethod.TRANSFER, PaymentMethod.CARD])
        .openapi({ example: "CASH", description: "PAYOS chỉ ghi nhận qua webhook, không nhập tay" }),
    note: z.string().trim().max(300).optional(),
}).openapi("RecordPaymentBody");

export const CreatePaymentLinkBody = z.object({
    amount: positiveMoney.optional().openapi({ description: "Bỏ trống = trả hết phần còn nợ" }),
}).openapi("CreatePaymentLinkBody");

export const CancelInvoiceBody = z.object({
    reason: z.string().trim().min(2, "Cần lý do huỷ").max(300),
}).openapi("CancelInvoiceBody");

export const ListInvoicesQuery = PaginationQuery.extend({
    patientId: z.string().uuid().optional(),
    status: z.nativeEnum(InvoiceStatus).optional(),
    from: dateOnly.optional(),
    to: dateOnly.optional(),
}).openapi("ListInvoicesQuery");
const InvoiceItemView = z.object({
    invoiceItemId: z.string().uuid(),
    itemType: z.string(),
    name: z.string(),
    code: z.string().nullable(),
    quantity: z.number(),
    unitPrice: z.number(),
    subtotal: z.number(),
});
const PaymentView = z.object({
    paymentId: z.string().uuid(),
    amount: z.number(),
    method: z.nativeEnum(PaymentMethod),
    paidAt: z.date(),
    note: z.string().nullable(),
});
const InvoiceDetail = z.object({
    invoiceId: z.string().uuid(),
    invoiceNo: z.string(),
    status: z.nativeEnum(InvoiceStatus),
    treatmentRecordId: z.string().uuid().nullable(),
    patient: z.object({ patientId: z.string().uuid(), patientCode: z.string(), fullName: z.string(), phone: z.string().nullable() }),
    totalAmount: z.number(), discount: z.number(), finalAmount: z.number(),
    paid: z.number(), remaining: z.number(),
    hasPdf: z.boolean(),
    cancelReason: z.string().nullable(),
    issuedAt: z.date(),
    items: z.array(InvoiceItemView),
    payments: z.array(PaymentView),
}).openapi("InvoiceDetail");

const InvoiceListItem = z.object({
    invoiceId: z.string().uuid(),
    invoiceNo: z.string(),
    patientName: z.string(),
    status: z.nativeEnum(InvoiceStatus),
    finalAmount: z.number(),
    paid: z.number(),
    issuedAt: z.date(),
}).openapi("InvoiceListItem");

const PaymentLinkView = z.object({
    reused: z.boolean(),
    orderCode: z.string(),
    amount: z.number(),
    checkoutUrl: z.string().nullable(),
    qrCode: z.string().nullable(),
    expiresAt: z.date(),
}).openapi("PaymentLinkView");

export const InvoiceResponse = envelope(InvoiceDetail, "InvoiceResponse");
export const InvoicesResponse = pagedEnvelope(InvoiceListItem, "InvoicesResponse");
export const PaymentLinkResponse = envelope(PaymentLinkView, "PaymentLinkResponse");

export type InvoiceIdParams = z.infer<typeof InvoiceIdParams>;
export type CreateFromTreatmentBody = z.infer<typeof CreateFromTreatmentBody>;
export type CreateRetailBody = z.infer<typeof CreateRetailBody>;
export type RecordPaymentBody = z.infer<typeof RecordPaymentBody>;
export type CreatePaymentLinkBody = z.infer<typeof CreatePaymentLinkBody>;
export type CancelInvoiceBody = z.infer<typeof CancelInvoiceBody>;
export type ListInvoicesQuery = z.infer<typeof ListInvoicesQuery>;
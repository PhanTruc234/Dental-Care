import { StockTransactionType } from "../../generated/prisma/enums.js";
import { envelope } from "../../shared/openapi/envelope.js";
import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";
const dateOnly = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Ngày không hợp lệ");
const futureDate = dateOnly.refine((s) => {
    const today = new Date().toISOString().slice(0, 10);
    return s > today;
}, "Hạn dùng phải ở tương lai");

const positiveInt = z.number()
    .int("Phải là số nguyên")
    .positive("Phải lớn hơn 0")
    .max(1_000_000, "Số lượng vượt giới hạn");
const money = z.number()
    .nonnegative("Giá không được âm")
    .max(9_999_999_999, "Giá vượt giới hạn");

export const MedicineIdParams = z.object({
    medicineId: z.string().uuid("medicineId không hợp lệ"),
}).openapi("InvMedicineIdParams");

export const BatchIdParams = z.object({
    batchId: z.string().uuid("batchId không hợp lệ"),
}).openapi("InvBatchIdParams");

export const ImportBatchBody = z.object({
    medicineId: z.string().uuid("medicineId không hợp lệ"),
    lotNumber: z.string().trim().min(1, "Thiếu số lô").max(50)
        .openapi({ example: "LOT2026A" }),
    expiryDate: futureDate.openapi({ example: "2027-12-31" }),
    quantity: positiveInt.openapi({ example: 100 }),
    costPrice: money.openapi({ example: 1500 }),
    reason: z.string().trim().max(300).optional()
        .openapi({ description: "Ghi chú nhập (số hoá đơn NCC...)" }),
}).openapi("ImportBatchBody");
export const ExportStockBody = z.object({
    medicineId: z.string().uuid("medicineId không hợp lệ"),
    quantity: positiveInt.openapi({ example: 20 }),
    reason: z.string().trim().max(300).optional()
        .openapi({ description: "Lý do xuất (bán lẻ, kê đơn...)" }),
}).openapi("ExportStockBody");

export const AdjustStockBody = z.object({
    batchId: z.string().uuid("batchId không hợp lệ"),
    newQuantity: z.number().int("Phải là số nguyên").min(0, "Không được âm").max(1_000_000),
    reason: z.string().trim().min(2, "Cần lý do điều chỉnh").max(300)
        .openapi({ example: "Kiểm kê lệch / Hủy hết hạn" }),
}).openapi("AdjustStockBody");

export const NearExpiryQuery = z.object({
    days: z.coerce.number().int().min(1).max(365).default(30),
}).openapi("NearExpiryQuery");

export const StockTransactionsQuery = PaginationQuery.extend({
    medicineId: z.string().uuid().optional(),
    batchId: z.string().uuid().optional(),
    type: z.nativeEnum(StockTransactionType).optional(),
    from: dateOnly.optional(),
    to: dateOnly.optional(),
}).refine((v) => !(v.from && v.to) || v.from <= v.to, { message: "from phải <= to", path: ["from"] })
    .openapi("StockTransactionsQuery");

const BatchItem = z.object({
    batchId: z.string().uuid(),
    lotNumber: z.string(),
    expiryDate: z.date(),
    quantityIn: z.number(),
    quantityRemaining: z.number(),
    costPrice: z.number(),
    daysUntilExpiry: z.number(),
}).openapi("BatchItem");

const MedicineStock = z.object({
    medicineId: z.string().uuid(),
    code: z.string(),
    name: z.string(),
    unit: z.string(),
    minStock: z.number(),
    totalRemaining: z.number(),
    batches: z.array(BatchItem),
}).openapi("MedicineStock");

const LowStockItem = z.object({
    medicineId: z.string().uuid(),
    code: z.string(),
    name: z.string(),
    unit: z.string(),
    minStock: z.number(),
    currentStock: z.number(),
    shortage: z.number(),
}).openapi("LowStockItem");

const NearExpiryItem = z.object({
    batchId: z.string().uuid(),
    medicineId: z.string().uuid(),
    medicineName: z.string(),
    lotNumber: z.string(),
    expiryDate: z.date(),
    quantityRemaining: z.number(),
    daysUntilExpiry: z.number(),
}).openapi("NearExpiryItem");

const StockTransactionItem = z.object({
    stockTransactionId: z.string().uuid(),
    type: z.nativeEnum(StockTransactionType),
    medicineName: z.string(),
    lotNumber: z.string().nullable(),
    quantity: z.number(),
    reason: z.string().nullable(),
    createdByName: z.string().nullable(),
    createdAt: z.date(),
}).openapi("StockTransactionItem");
const ExportResult = z.object({
    medicineId: z.string().uuid(),
    totalExported: z.number(),
    lines: z.array(z.object({
        batchId: z.string().uuid(),
        lotNumber: z.string(),
        expiryDate: z.date(),
        quantity: z.number(),
    })),
}).openapi("ExportResult");

export const BatchResponse = envelope(BatchItem, "BatchResponse");
export const MedicineStockResponse = envelope(MedicineStock, "MedicineStockResponse");
export const ExportResultResponse = envelope(ExportResult, "ExportResultResponse");
export const LowStockResponse = envelope(z.array(LowStockItem), "LowStockResponse");
export const NearExpiryResponse = envelope(z.array(NearExpiryItem), "NearExpiryResponse");
export const StockTransactionsResponse = pagedEnvelope(StockTransactionItem, "StockTransactionsResponse");
export type MedicineIdParams = z.infer<typeof MedicineIdParams>;
export type BatchIdParams = z.infer<typeof BatchIdParams>;
export type ImportBatchBody = z.infer<typeof ImportBatchBody>;
export type ExportStockBody = z.infer<typeof ExportStockBody>;
export type AdjustStockBody = z.infer<typeof AdjustStockBody>;
export type NearExpiryQuery = z.infer<typeof NearExpiryQuery>;
export type StockTransactionsQuery = z.infer<typeof StockTransactionsQuery>;
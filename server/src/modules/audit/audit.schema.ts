import { z } from "../../shared/openapi/zod.js";
import { PaginationQuery, pagedEnvelope } from "../../shared/schemas/pagination.schema.js";

const isoDate = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày phải dạng YYYY-MM-DD")
    .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Ngày không hợp lệ");

export const ListAuditLogsQuery = PaginationQuery.extend({
    // Ai thực hiện. Bỏ trống = mọi người + cả hành động hệ thống (userId null).
    userId: z.string().uuid("userId không hợp lệ").optional(),
    // Bảng bị tác động: "Patient", "Service", "User"...
    entity: z.string().trim().min(1).max(50).optional(),
    // Một bản ghi cụ thể - xem toàn bộ lịch sử của nó.
    entityId: z.string().trim().min(1).max(100).optional(),
    // Loại hành động: "LOGIN_FAILED", "SERVICE_UPDATED"...
    action: z.string().trim().min(1).max(50).optional(),
    from: isoDate.optional(),
    to: isoDate.optional(),
}).refine((v) => !(v.from && v.to) || v.from <= v.to, { message: "from phải <= to", path: ["from"] })
    .openapi("ListAuditLogsQuery");

const AuditLogItem = z.object({
    auditLogId: z.string().uuid(),
    action: z.string().openapi({ example: "SERVICE_UPDATED" }),
    entity: z.string().openapi({ example: "Service" }),
    entityId: z.string().nullable(),
    // Người thực hiện - null với hành động của hệ thống (cron, migration).
    actor: z.object({
        userId: z.string().uuid(),
        email: z.string().email(),
        role: z.string(),
    }).nullable(),
    ip: z.string().nullable(),
    device: z.string().nullable().openapi({ example: "Chrome 120 trên Windows 10" }),
    oldValue: z.unknown().nullable(),
    newValue: z.unknown().nullable(),
    createdAt: z.date(),
}).openapi("AuditLogItem");

export const AuditLogsResponse = pagedEnvelope(AuditLogItem, "AuditLogsResponse");

export type ListAuditLogsQuery = z.infer<typeof ListAuditLogsQuery>;

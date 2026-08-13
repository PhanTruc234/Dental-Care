import { z } from "@/shared/openapi/zod.js";
import { envelope } from "@/shared/openapi/envelope.js";

const Revenue = z.object({
    today: z.number(),
    todayDeltaPct: z.number(),
    month: z.number(),
    monthDeltaPct: z.number(),
    byMethod: z.array(z.object({
        method: z.enum(["CASH", "TRANSFER", "CARD", "PAYOS"]), amount: z.number(),
    })),
    serviceVsMedicine: z.object({ service: z.number(), medicine: z.number() }),
    daily: z.array(z.object({ date: z.string(), amount: z.number() })),
}).openapi("DashboardRevenue");

const DashboardSummary = z.object({
    revenue: Revenue,
    receivables: z.object({ totalOutstanding: z.number(), invoiceCount: z.number() }),
    appointmentsToday: z.object({
        total: z.number(),
        byStatus: z.object({
            PENDING: z.number(), CONFIRMED: z.number(), CHECKED_IN: z.number(),
            COMPLETED: z.number(), CANCELLED: z.number(), NO_SHOW: z.number(),
        }),
    }),
}).openapi("DashboardSummary");

export const DashboardSummaryResponse = envelope(DashboardSummary, "DashboardSummaryResponse").openapi("DashboardSummaryResponse");
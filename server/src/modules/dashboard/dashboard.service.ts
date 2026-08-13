import { InvoiceItemType, Prisma } from "@/generated/prisma/client.js";
import { prisma } from "@/shared/configs/prisma.js";

type Bounds = {
    todayStart: Date; tomorrowStart: Date; yesterdayStart: Date;
    monthStart: Date; prevMonthStart: Date; prevMonthCutoff: Date; day30Start: Date;
};
const pct = (cur: number, prev: number) => prev > 0 ? Math.round(((cur - prev) / prev) * 100) : 0;

const num = (d: Prisma.Decimal | null | undefined) => Number(d ?? 0)

export const getBounds = async (): Promise<Bounds> => {
    const rows = await prisma.$queryRaw<Bounds[]>
        `
        SELECT
            (date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh'))  AT TIME ZONE 'Asia/Ho_Chi_Minh' AS "todayStart",

            (date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') + interval '1 day') AT TIME ZONE 'Asia/Ho_Chi_Minh' AS "tomorrowStart",

            (date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '1 day') AT TIME ZONE 'Asia/Ho_Chi_Minh' AS "yesterdayStart",

            (date_trunc('month', now() AT TIME ZONE 'Asia/Ho_Chi_Minh')) AT TIME ZONE 'Asia/Ho_Chi_Minh' AS "monthStart",

            (date_trunc('month', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '1 month') AT TIME ZONE 'Asia/Ho_Chi_Minh' AS "prevMonthStart", 

            (now() - interval '1 month') AS "prevMonthCutoff", 

            (date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '29 days') AT TIME ZONE 'Asia/Ho_Chi_Minh' AS "day30Start"
    `;
    return rows[0];
}
export const sumPayments = async (gte: Date, lt?: Date): Promise<number> => {
    const r = await prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
            paidAt: {
                gte,
                ...(lt ? { lt } : {})
            }
        }
    })
    return num(r._sum.amount);
}
export const getRevenueTotals = async (b: Bounds) => {
    const [today, yesterday, month, prevMonthToDate] = await Promise.all([
        sumPayments(b.todayStart, b.tomorrowStart),
        sumPayments(b.yesterdayStart, b.todayStart),
        sumPayments(b.monthStart),
        sumPayments(b.prevMonthStart, b.prevMonthCutoff),
    ])
    return {
        today,
        todayDeltaPct: pct(today, yesterday),
        month,
        monthDeltaPct: pct(month, prevMonthToDate),
    };
}
export const getDaily = () => {
    return prisma.$queryRaw<{ date: string; amount: number }[]>
        `
        SELECT to_char(d.day, 'YYYY-MM-DD') AS "date",
                COALESCE(SUM(p.amount), 0)::float8 AS "amount"
        FROM generate_series(
                date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') - interval '29 days',
                date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh'),
                interval '1 day'
                ) AS d(day)
        LEFT JOIN payments p
                ON (p.paid_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = d.day::date
        GROUP BY d.day
        ORDER BY d.day
    `;
}
const getByMethod = async (b: Bounds) => {
    const rows = await prisma.payment.groupBy({
        by: ["method"],
        _sum: { amount: true },
        where: { paidAt: { gte: b.monthStart, lt: new Date() } },
    });
    return rows.map((r) => ({ method: r.method, amount: num(r._sum.amount) }));
};
const getServiceVsMedicine = async (b: Bounds) => {
    const rows = await prisma.invoiceItem.groupBy({
        by: ["itemType"],
        _sum: { subtotal: true },
        where: { invoice: { issuedAt: { gte: b.monthStart, lt: new Date() } } },
    });
    const pick = (t: InvoiceItemType) => num(rows.find((r) => r.itemType === t)?._sum.subtotal);
    return { service: pick(InvoiceItemType.SERVICE), medicine: pick(InvoiceItemType.MEDICINE) };
};
const getReceivables = async () => {
    const rows = await prisma.$queryRaw<{ totalOutstanding: number; invoiceCount: number }[]>
        `
        SELECT COALESCE(SUM(i.final_amount - COALESCE(pp.paid, 0)), 0)::float8 AS "totalOutstanding",
                COUNT(*)::int AS "invoiceCount"
        FROM invoices i
        LEFT JOIN (
            SELECT invoice_id, SUM(amount) AS paid 
            FROM payments 
            GROUP BY invoice_id
        ) pp ON pp.invoice_id = i.invoice_id
        WHERE i.status IN ('UNPAID', 'PARTIALLY_PAID')
    `;
    return rows[0];
};
const getAppointmentsToday = async (b: Bounds) => {
    const rows = await prisma.appointment.groupBy({
        by: ["status"],
        _count: { _all: true },
        where: { scheduledAt: { gte: b.todayStart, lt: b.tomorrowStart } },
    });
    const byStatus = { PENDING: 0, CONFIRMED: 0, CHECKED_IN: 0, COMPLETED: 0, CANCELLED: 0, NO_SHOW: 0 };
    let total = 0;
    for (const r of rows) {
        byStatus[r.status] = r._count._all;
        total += r._count._all;
    }
    return { total, byStatus };
};
export const getSummary = async () => {
    const b = await getBounds();
    const [totals, daily, byMethod, serviceVsMedicine, receivables, appointmentsToday] =
        await Promise.all([
            getRevenueTotals(b),
            getDaily(),
            getByMethod(b),
            getServiceVsMedicine(b),
            getReceivables(),
            getAppointmentsToday(b),
        ]);
    return {
        revenue: { ...totals, byMethod, serviceVsMedicine, daily },
        receivables,
        appointmentsToday,
    };
};
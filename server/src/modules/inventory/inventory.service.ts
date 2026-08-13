import { Prisma } from "@/generated/prisma/client.js";
import { StockTransactionType } from "@/generated/prisma/enums.js";
import { prisma } from "@/shared/configs/prisma.js";
import { AuditAction, writeAudit } from "@/shared/services/audit.service.js";
import { BadRequestError, ConflictError, NotFoundError } from "@/shared/utils/AppError.js";
import { paginate, skipTake } from "@/shared/utils/paginate.js";
import { RequestContext } from "@/shared/utils/request-context.js";
import { AdjustStockBody, ExportStockBody, ImportBatchBody, MedicineIdParams, NearExpiryQuery, StockTransactionsQuery } from "./inventory.schema.js";

const resolveStaffId = async (userId: string) => {
    const s = await prisma.staff.findUnique({ where: { userId }, select: { staffId: true } });
    return s?.staffId ?? null;
};
const daysUntilExpiry = (expiry: Date) => {
    const a = new Date(expiry);
    a.setHours(0, 0, 0, 0);
    const b = new Date();
    b.setHours(0, 0, 0, 0);
    return Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
};
const shapeBatch = (b: {
    batchId: string;
    lotNumber: string;
    expiryDate: Date;
    quantityIn: number;
    quantityRemaining: number;
    costPrice: Prisma.Decimal;
}) => ({
    batchId: b.batchId,
    lotNumber: b.lotNumber,
    expiryDate: b.expiryDate,
    quantityIn: b.quantityIn,
    quantityRemaining: b.quantityRemaining,
    costPrice: Number(b.costPrice),
    daysUntilExpiry: daysUntilExpiry(b.expiryDate),
})

export const deductStockFEFO = async (tx: Prisma.TransactionClient, { medicineId, quantity, reason, createdById }: { medicineId: string; quantity: number; reason?: string; createdById: string | null }) => {
    const batches = await tx.$queryRaw<{ batch_id: string; lot_number: string; expiry_date: Date; quantity_remaining: number }[]>
        `
        SELECT batch_id, lot_number, expiry_date, quantity_remaining
        FROM medicine_batches
        WHERE medicine_id = ${medicineId}::uuid AND quantity_remaining > 0 AND expiry_date >= CURRENT_DATE
        ORDER BY expiry_date ASC
        FOR UPDATE
    `;
    const available = batches.reduce((s, b) => s + b.quantity_remaining, 0);
    if (available < quantity) {
        throw new BadRequestError(`Không đủ tồn kho: còn ${available}, cần ${quantity}`);
    }

    let need = quantity;
    const lines: { batchId: string; lotNumber: string; expiryDate: Date; quantity: number }[] = [];
    for (const b of batches) {
        if (need === 0) break;
        const take = Math.min(b.quantity_remaining, need);
        await tx.medicineBatch.update({ where: { batchId: b.batch_id }, data: { quantityRemaining: { decrement: take } } });
        await tx.stockTransaction.create({ data: { type: StockTransactionType.EXPORT, medicineId, batchId: b.batch_id, quantity: take, reason, createdById } });
        lines.push({ batchId: b.batch_id, lotNumber: b.lot_number, expiryDate: b.expiry_date, quantity: take });
        need -= take;
    }
    return { totalExported: quantity, lines };
};

export const importBatch = async (actorId: string, data: ImportBatchBody, context: RequestContext = {}) => {
    const { medicineId, expiryDate, lotNumber, quantity, costPrice, reason } = data
    const medicine = await prisma.medicine.findFirst({
        where: { medicineId, isActive: true }, select: { medicineId: true }
    })
    if (!medicine) {
        throw new BadRequestError("Không tìm thấy thuốc")
    }
    const createdById = await resolveStaffId(actorId);
    const batch = await prisma.$transaction(async (tx) => {
        const existing = await tx.medicineBatch.findUnique({
            where: {
                medicineId_lotNumber: {
                    medicineId,
                    lotNumber,
                },
            },
            select: { batchId: true }
        })

        if (existing) {
            throw new ConflictError("Lô thuốc đã tồn tại")
        }

        const created = await tx.medicineBatch.create({
            data: {
                medicineId,
                lotNumber,
                expiryDate: new Date(`${expiryDate}T00:00:00Z`),
                quantityIn: quantity,
                quantityRemaining: quantity,
                costPrice,
            },
        })

        await tx.stockTransaction.create({
            data: {
                type: StockTransactionType.IMPORT,
                medicineId,
                batchId: created.batchId,
                quantity,
                reason,
                createdById,
            },
        })
        return created
    })
    await writeAudit({
        action: AuditAction.STOCK_IMPORTED,
        entity: "MedicineBatch",
        entityId: batch.batchId,
        userId: actorId,
        newValue: { medicineId, lotNumber, quantity, costPrice: String(costPrice) },
        context,
    });
    return { message: "Nhập lô thành công", batch: shapeBatch(batch) };
}
export const exportStock = async (actorId: string, data: ExportStockBody, context: RequestContext = {}) => {
    const { medicineId, quantity, reason } = data
    const medicine = await prisma.medicine.findFirst({
        where: { medicineId, isActive: true }, select: { medicineId: true }
    })
    if (!medicine) {
        throw new BadRequestError("Không tìm thấy thuốc")
    }
    const createdById = await resolveStaffId(actorId);
    const result = await prisma.$transaction(async (tx) => {
        return deductStockFEFO(tx, { medicineId, quantity, reason, createdById })
    })
    await writeAudit({
        action: AuditAction.STOCK_EXPORTED, entity: "Medicine",
        entityId: medicineId, userId: actorId,
        newValue: { quantity, lines: result.lines.map((l) => ({ lot: l.lotNumber, qty: l.quantity })) },
        context,
    });

    return { message: "Xuất kho thành công", result: { medicineId, ...result } };
}
export const adjustStock = async (actorId: string, data: AdjustStockBody, context: RequestContext = {}) => {
    const { batchId, newQuantity, reason } = data
    const createdById = await resolveStaffId(actorId);
    const batch = await prisma.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ medicine_id: string; quantity_remaining: number }[]>
            `   SELECT medicine_id, quantity_remaining
            FROM medicine_batches
            WHERE batch_id = ${batchId}::uuid
            FOR UPDATE
        `
        if (rows.length === 0) {
            throw new NotFoundError("Không tim thấy lô thuốc")
        }
        const current = rows[0];
        const delta = newQuantity - current.quantity_remaining;
        const updated = await tx.medicineBatch.update({
            where: { batchId },
            data: { quantityRemaining: newQuantity },
            select: {
                batchId: true,
                lotNumber: true,
                expiryDate: true,
                quantityIn: true,
                quantityRemaining: true,
                costPrice: true,
            },
        });
        if (delta !== 0) {
            await tx.stockTransaction.create({
                data: {
                    type: StockTransactionType.ADJUSTMENT,
                    medicineId: current.medicine_id,
                    batchId,
                    quantity: Math.abs(delta),
                    reason: `${reason} (${current.quantity_remaining} → ${newQuantity})`,
                    createdById,
                },
            });
        }
        return updated;
    })
    await writeAudit({
        action: AuditAction.STOCK_ADJUSTED, entity: "MedicineBatch",
        entityId: batchId, userId: actorId,
        newValue: { newQuantity, reason },
        context,
    });

    return { message: "Điều chỉnh tồn kho thành công", batch: shapeBatch(batch) };
}
export const listLowStock = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const grouped = await prisma.medicineBatch.groupBy({
        by: ["medicineId"],
        where: { expiryDate: { gte: today } },
        _sum: { quantityRemaining: true },
    });
    const stockMap = new Map(grouped.map((g) => [g.medicineId, g._sum.quantityRemaining ?? 0]));
    const medicines = await prisma.medicine.findMany({
        where: { isActive: true },
        select: { medicineId: true, code: true, name: true, unit: true, minStock: true },
    });
    return medicines
        .map((m) => {
            const currentStock = stockMap.get(m.medicineId) ?? 0;
            return { ...m, currentStock, shortage: m.minStock - currentStock };
        })
        .filter((m) => m.currentStock < m.minStock)
        .sort((a, b) => b.shortage - a.shortage);
}
export const listNearExpiry = async ({ days }: NearExpiryQuery) => {
    const threshold = new Date();
    threshold.setHours(0, 0, 0, 0);
    threshold.setDate(threshold.getDate() + days);

    const batches = await prisma.medicineBatch.findMany({
        where: { quantityRemaining: { gt: 0 }, expiryDate: { lte: threshold } },
        orderBy: { expiryDate: "asc" },
        select: {
            batchId: true,
            medicineId: true,
            lotNumber: true,
            expiryDate: true,
            quantityRemaining: true,
            medicine: {
                select: {
                    name: true
                }
            },
        },
    });

    return batches.map((b) => ({
        batchId: b.batchId,
        medicineId: b.medicineId,
        medicineName: b.medicine.name,
        lotNumber: b.lotNumber,
        expiryDate: b.expiryDate,
        quantityRemaining: b.quantityRemaining,
        daysUntilExpiry: daysUntilExpiry(b.expiryDate),
    }));
};
export const getMedicineStock = async ({ medicineId }: MedicineIdParams) => {
    const medicine = await prisma.medicine.findUnique({
        where: { medicineId },
        select: {
            medicineId: true,
            code: true,
            name: true,
            unit: true,
            minStock: true,
            batches: {
                orderBy: { expiryDate: "asc" },
                select: {
                    batchId: true,
                    lotNumber: true,
                    expiryDate: true,
                    quantityIn: true,
                    quantityRemaining: true,
                    costPrice: true,
                },
            },
        },
    });
    if (!medicine) throw new NotFoundError("Không tìm thấy thuốc");

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalRemaining = medicine.batches.filter((b) => b.expiryDate >= today).reduce((s, b) => s + b.quantityRemaining, 0);

    return {
        medicineId: medicine.medicineId,
        code: medicine.code,
        name: medicine.name,
        unit: medicine.unit,
        minStock: medicine.minStock,
        totalRemaining,
        batches: medicine.batches.map(shapeBatch),
    };
};
export const listStockTransactions = async ({ page, limit, medicineId, batchId, type, from, to }: StockTransactionsQuery) => {
    const createdAt: Prisma.DateTimeFilter = {};
    if (from) createdAt.gte = new Date(`${from}T00:00:00Z`);
    if (to) createdAt.lt = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000);
    const where: Prisma.StockTransactionWhereInput = {
        ...(medicineId ? { medicineId } : {}),
        ...(batchId ? { batchId } : {}),
        ...(type ? { type } : {}),
        ...(from || to ? { createdAt } : {}),
    };

    const [rows, total] = await Promise.all([
        prisma.stockTransaction.findMany({
            where,
            ...skipTake(page, limit),
            orderBy: { createdAt: "desc" },
            select: {
                stockTransactionId: true, type: true, quantity: true, reason: true, createdAt: true,
                medicine: { select: { name: true } },
                batch: { select: { lotNumber: true } },
                createdBy: { select: { fullName: true } },
            },
        }),
        prisma.stockTransaction.count({ where }),
    ]);

    const items = rows.map((r) => ({
        stockTransactionId: r.stockTransactionId,
        type: r.type,
        medicineName: r.medicine.name,
        lotNumber: r.batch?.lotNumber ?? null,
        quantity: r.quantity,
        reason: r.reason,
        createdByName: r.createdBy?.fullName ?? null,
        createdAt: r.createdAt,
    }));
    return paginate(items, total, page, limit);
};
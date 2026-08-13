import { Prisma } from "@/generated/prisma/client.js";
import { prisma } from "@/shared/configs/prisma.js";
import { paginate, skipTake } from "@/shared/utils/paginate.js";
import { describeDevice } from "@/shared/utils/user-agent.js";
import type { ListAuditLogsQuery } from "./audit.schema.js";

const select = {
    auditLogId: true,
    action: true,
    entity: true,
    entityId: true,
    ip: true,
    userAgent: true,
    oldValue: true,
    newValue: true,
    createdAt: true,
    user: {
        select: {
            userId: true,
            email: true,
            role: true
        }
    },
} satisfies Prisma.AuditLogSelect;

const shape = (a: Prisma.AuditLogGetPayload<{ select: typeof select }>) => ({
    auditLogId: a.auditLogId,
    action: a.action,
    entity: a.entity,
    entityId: a.entityId,
    actor: a.user ? { userId: a.user.userId, email: a.user.email, role: a.user.role } : null,
    ip: a.ip,
    device: a.userAgent ? describeDevice(a.userAgent) : null,
    oldValue: a.oldValue,
    newValue: a.newValue,
    createdAt: a.createdAt,
});

export const listAuditLogs = async ({ page, limit, userId, entity, entityId, action, from, to }: ListAuditLogsQuery) => {
    const createdAt: Prisma.DateTimeFilter = {};
    if (from) createdAt.gte = new Date(`${from}T00:00:00Z`);
    if (to) createdAt.lt = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000);

    const where: Prisma.AuditLogWhereInput = {
        ...(userId ? { userId } : {}),
        ...(entity ? { entity } : {}),
        ...(entityId ? { entityId } : {}),
        ...(action ? { action } : {}),
        ...(from || to ? { createdAt } : {}),
    };

    const [rows, total] = await Promise.all([
        prisma.auditLog.findMany({
            where, ...skipTake(page, limit),
            orderBy: { createdAt: "desc" },
            select,
        }),
        prisma.auditLog.count({ where }),
    ]);
    return paginate(rows.map(shape), total, page, limit);
};

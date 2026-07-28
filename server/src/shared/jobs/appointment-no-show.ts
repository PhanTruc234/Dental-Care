import cron from "node-cron";
import { AppointmentStatus } from "../../generated/prisma/enums.js";
import { prisma } from "../configs/prisma.js";
import { logger } from "../configs/logger.js";
import { AuditAction, writeAudit } from "../services/audit.service.js";

const GRACE_MINUTES = 60;
export const startAppointmentNoShowJob = () => {
    cron.schedule("*/15 * * * *", async () => {
        try {
            const cutoff = new Date(Date.now() - GRACE_MINUTES * 60_000);
            const stale = await prisma.appointment.findMany({
                where: {
                    status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
                    scheduledAt: { lt: cutoff },
                },
                select: { appointmentId: true, status: true },
            });
            if (stale.length === 0) return;

            let updatedCount = 0;
            for (const s of stale) {
                const updated = await prisma.appointment.updateMany({
                    where: { appointmentId: s.appointmentId, status: s.status },
                    data: { status: AppointmentStatus.NO_SHOW },
                });
                if (updated.count === 0) continue;
                updatedCount += 1;
                await writeAudit({
                    action: AuditAction.APPOINTMENT_NO_SHOW,
                    entity: "Appointment",
                    entityId: s.appointmentId,
                    userId: null,
                    oldValue: { status: s.status },
                    newValue: { status: AppointmentStatus.NO_SHOW, auto: true },
                });
            }
            logger.info({ count: updatedCount }, "Tu danh dau no-show cac lich qua gio");
        } catch (err) {
            logger.error({ err }, "Loi khi tu danh dau no-show");
        }
    });
    logger.info("Da bat cron tu danh dau no-show");
};

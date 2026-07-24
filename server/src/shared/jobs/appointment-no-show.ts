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

            await prisma.appointment.updateMany({
                where: { appointmentId: { in: stale.map((s) => s.appointmentId) } },
                data: { status: AppointmentStatus.NO_SHOW },
            });

            for (const s of stale) {
                await writeAudit({
                    action: AuditAction.APPOINTMENT_NO_SHOW,
                    entity: "Appointment",
                    entityId: s.appointmentId,
                    userId: null,
                    oldValue: { status: s.status },
                    newValue: { status: AppointmentStatus.NO_SHOW, auto: true },
                });
            }
            logger.info({ count: stale.length }, "Tự đánh dấu no-show các lịch quá giờ");
        } catch (err) {
            logger.error({ err }, "Lỗi khi tự đánh dấu no-show");
        }
    });
    logger.info("Đã bật cron tự đánh dấu no-show");
};

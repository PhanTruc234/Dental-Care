import cron from "node-cron";
import { AppointmentStatus } from "../../generated/prisma/enums.js";
import { env } from "../configs/dotenv.js";
import { logger } from "../configs/logger.js";
import { prisma } from "../configs/prisma.js";
import { notifyAppointmentByEmail } from "../services/appointment-email.service.js";

const RUN_EVERY_15_MINUTES = "*/15 * * * *";
const CLAIM_TIMEOUT_MINUTES = 30;
const BATCH_SIZE = 100;

export const runAppointmentReminderJob = async (): Promise<void> => {
    const now = new Date();
    const reminderWindowEnd = new Date(
        now.getTime() + env.APPOINTMENT_REMINDER_HOURS * 60 * 60_000,
    );
    const staleClaimBefore = new Date(
        now.getTime() - CLAIM_TIMEOUT_MINUTES * 60_000,
    );

    const candidates = await prisma.appointment.findMany({
        where: {
            status: AppointmentStatus.CONFIRMED,
            scheduledAt: { gte: now, lte: reminderWindowEnd },
            reminderSentAt: null,
            OR: [
                { reminderClaimedAt: null },
                { reminderClaimedAt: { lt: staleClaimBefore } },
            ],
        },
        select: { appointmentId: true },
        orderBy: { scheduledAt: "asc" },
        take: BATCH_SIZE,
    });

    let sentCount = 0;
    for (const candidate of candidates) {
        const claimedAt = new Date();
        const claimed = await prisma.appointment.updateMany({
            where: {
                appointmentId: candidate.appointmentId,
                status: AppointmentStatus.CONFIRMED,
                scheduledAt: { gte: now, lte: reminderWindowEnd },
                reminderSentAt: null,
                OR: [
                    { reminderClaimedAt: null },
                    { reminderClaimedAt: { lt: staleClaimBefore } },
                ],
            },
            data: { reminderClaimedAt: claimedAt },
        });
        if (claimed.count === 0) continue;

        const sent = await notifyAppointmentByEmail(
            candidate.appointmentId,
            "REMINDER",
        );
        if (sent) {
            const completed = await prisma.appointment.updateMany({
                where: {
                    appointmentId: candidate.appointmentId,
                    reminderSentAt: null,
                    reminderClaimedAt: claimedAt,
                },
                data: {
                    reminderSentAt: new Date(),
                    reminderClaimedAt: null,
                },
            });
            sentCount += completed.count;
            continue;
        }

        await prisma.appointment.updateMany({
            where: {
                appointmentId: candidate.appointmentId,
                reminderSentAt: null,
                reminderClaimedAt: claimedAt,
            },
            data: { reminderClaimedAt: null },
        });
    }

    if (sentCount > 0) {
        logger.info({ count: sentCount }, "Đã gửi email nhắc lịch khám");
    }
};

export const startAppointmentReminderJob = (): void => {
    cron.schedule(RUN_EVERY_15_MINUTES, async () => {
        try {
            await runAppointmentReminderJob();
        } catch (error) {
            logger.error({ err: error }, "Lỗi khi chạy job nhắc lịch khám");
        }
    });
    logger.info(
        { hoursBefore: env.APPOINTMENT_REMINDER_HOURS },
        "Đã bật cron gửi email nhắc lịch khám",
    );
};

import cron from "node-cron";
import { prisma } from "../configs/prisma.js";
import { logger } from "../configs/logger.js";

export const startTokenCleanupJob = () => {
    cron.schedule("0 3 * * *", async () => {
        try {
            const now = new Date();
            const revokedCutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

            const result = await prisma.refreshToken.deleteMany({
                where: {
                    OR: [
                        { expiresAt: { lt: now } },
                        { revokedAt: { not: null, lt: revokedCutoff } },
                    ],
                },
            });
            logger.info({ deleted: result.count }, "Da don refresh token cu");
        } catch (err) {
            logger.error({ err }, "Loi khi don refresh token");
        }
    });
    logger.info("Da bat cron don refresh token");
};

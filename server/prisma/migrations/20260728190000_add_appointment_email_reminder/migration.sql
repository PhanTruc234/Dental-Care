-- AlterTable
ALTER TABLE "appointments"
ADD COLUMN "reminder_claimed_at" TIMESTAMPTZ(6),
ADD COLUMN "reminder_sent_at" TIMESTAMPTZ(6);

-- CreateIndex
CREATE INDEX "appointments_status_scheduled_at_reminder_sent_at_idx"
ON "appointments"("status", "scheduled_at", "reminder_sent_at");

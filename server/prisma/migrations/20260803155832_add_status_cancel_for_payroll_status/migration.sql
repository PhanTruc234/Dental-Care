-- AlterEnum
ALTER TYPE "PayrollStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "paid_at" TIMESTAMPTZ(6);

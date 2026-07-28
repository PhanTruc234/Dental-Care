-- CreateEnum
CREATE TYPE "TreatmentStatus" AS ENUM ('DRAFT', 'FINALIZED', 'VOIDED');

-- AlterTable
ALTER TABLE "treatment_records" ADD COLUMN     "status" "TreatmentStatus" NOT NULL DEFAULT 'DRAFT';

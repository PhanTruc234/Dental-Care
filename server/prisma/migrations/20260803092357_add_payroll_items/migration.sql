-- CreateEnum
CREATE TYPE "PayrollItemType" AS ENUM ('BASE', 'COMMISSION', 'BONUS', 'PENALTY', 'ALLOWANCE');

-- CreateTable
CREATE TABLE "payroll_items" (
    "payroll_item_id" UUID NOT NULL,
    "payroll_id" UUID NOT NULL,
    "type" "PayrollItemType" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "note" TEXT,
    "source_invoice_id" UUID,
    "source_treatment_record_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payroll_items_pkey" PRIMARY KEY ("payroll_item_id")
);

-- CreateIndex
CREATE INDEX "payroll_items_payroll_id_idx" ON "payroll_items"("payroll_id");

-- AddForeignKey
ALTER TABLE "payroll_items" ADD CONSTRAINT "payroll_items_payroll_id_fkey" FOREIGN KEY ("payroll_id") REFERENCES "payrolls"("payroll_id") ON DELETE CASCADE ON UPDATE CASCADE;

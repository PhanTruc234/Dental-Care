-- CreateEnum
CREATE TYPE "PaymentLinkStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED', 'EXPIRED');

-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'PAYOS';

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "cancel_reason" TEXT,
ADD COLUMN     "pdf_url" TEXT;

-- CreateTable
CREATE TABLE "payment_links" (
    "payment_link_id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "order_code" BIGINT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "gateway_id" TEXT,
    "checkout_url" TEXT,
    "qr_code" TEXT,
    "status" "PaymentLinkStatus" NOT NULL DEFAULT 'PENDING',
    "payment_id" UUID,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "payment_links_pkey" PRIMARY KEY ("payment_link_id")
);

-- CreateTable
CREATE TABLE "invoice_counters" (
    "year" INTEGER NOT NULL,
    "last_no" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "invoice_counters_pkey" PRIMARY KEY ("year")
);

-- CreateIndex
CREATE UNIQUE INDEX "payment_links_order_code_key" ON "payment_links"("order_code");

-- CreateIndex
CREATE UNIQUE INDEX "payment_links_payment_id_key" ON "payment_links"("payment_id");

-- CreateIndex
CREATE INDEX "payment_links_invoice_id_idx" ON "payment_links"("invoice_id");

-- AddForeignKey
ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("invoice_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_links" ADD CONSTRAINT "payment_links_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("payment_id") ON DELETE SET NULL ON UPDATE CASCADE;
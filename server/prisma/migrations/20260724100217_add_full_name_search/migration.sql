/*
  Warnings:

  - You are about to drop the column `isActive` on the `manufacturers` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "medicines" DROP CONSTRAINT "medicines_manufacturer_id_fkey";

-- AlterTable
ALTER TABLE "manufacturers" DROP COLUMN "isActive",
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "patients" ADD COLUMN     "full_name_search" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE INDEX "patients_full_name_search_idx" ON "patients"("full_name_search");

-- AddForeignKey
ALTER TABLE "medicines" ADD CONSTRAINT "medicines_manufacturer_id_fkey" FOREIGN KEY ("manufacturer_id") REFERENCES "manufacturers"("manufacturer_id") ON DELETE RESTRICT ON UPDATE CASCADE;

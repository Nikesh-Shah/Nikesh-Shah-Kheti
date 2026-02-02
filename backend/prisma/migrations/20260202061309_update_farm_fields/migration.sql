/*
  Warnings:

  - You are about to drop the column `unit` on the `Farm` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "unit",
ADD COLUMN     "current_crop" TEXT,
ADD COLUMN     "soil_type" TEXT;

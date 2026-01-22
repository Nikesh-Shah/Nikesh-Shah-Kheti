/*
  Warnings:

  - You are about to drop the column `moisture` on the `SensorReading` table. All the data in the column will be lost.
  - Added the required column `nitrogen` to the `SensorReading` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phosphorus` to the `SensorReading` table without a default value. This is not possible if the table is not empty.
  - Added the required column `potassium` to the `SensorReading` table without a default value. This is not possible if the table is not empty.
  - Added the required column `rainfall` to the `SensorReading` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SensorReading" DROP COLUMN "moisture",
ADD COLUMN     "nitrogen" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "phosphorus" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "potassium" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "rainfall" DOUBLE PRECISION NOT NULL;

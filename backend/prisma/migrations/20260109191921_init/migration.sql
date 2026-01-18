/*
  Warnings:

  - You are about to drop the column `climate_summary` on the `AIRecommendation` table. All the data in the column will be lost.
  - You are about to drop the column `confidence_score` on the `AIRecommendation` table. All the data in the column will be lost.
  - You are about to drop the column `soil_summary` on the `AIRecommendation` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AIRecommendation" DROP COLUMN "climate_summary",
DROP COLUMN "confidence_score",
DROP COLUMN "soil_summary";

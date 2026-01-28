-- DropForeignKey
ALTER TABLE "AIRecommendation" DROP CONSTRAINT "AIRecommendation_farmer_id_fkey";

-- AddForeignKey
ALTER TABLE "AIRecommendation" ADD CONSTRAINT "AIRecommendation_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "Farmer"("farmer_id") ON DELETE CASCADE ON UPDATE CASCADE;

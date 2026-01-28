-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_farmer_id_fkey";

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "Farmer"("farmer_id") ON DELETE CASCADE ON UPDATE CASCADE;

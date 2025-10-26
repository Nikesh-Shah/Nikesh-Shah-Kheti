-- DropForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_farmer_id_fkey";

-- DropIndex
DROP INDEX "OrderItem_vendor_id_idx";

-- DropIndex
DROP INDEX "Product_vendor_id_idx";

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "Farmer"("farmer_id") ON DELETE SET NULL ON UPDATE CASCADE;

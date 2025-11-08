-- CreateEnum
CREATE TYPE "CategoryAudience" AS ENUM ('FARMER', 'VENDOR', 'BOTH');

-- CreateEnum
CREATE TYPE "ProductType" AS ENUM ('AGRI_PRODUCE', 'FERTILIZER', 'CHEMICAL', 'EQUIPMENT', 'SEEDS', 'PESTICIDE', 'TOOLS', 'OTHER');

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "audience" "CategoryAudience" NOT NULL DEFAULT 'BOTH';

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "application" TEXT,
ADD COLUMN     "brand" TEXT,
ADD COLUMN     "composition" TEXT,
ADD COLUMN     "expiry_date" TIMESTAMP(3),
ADD COLUMN     "model" TEXT,
ADD COLUMN     "product_type" "ProductType" NOT NULL DEFAULT 'AGRI_PRODUCE';

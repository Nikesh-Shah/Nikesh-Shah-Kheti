-- Add VENDOR role
DO $$
BEGIN
  ALTER TYPE "UserRole" ADD VALUE 'VENDOR';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- CreateTable
CREATE TABLE "Vendor" (
    "vendor_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "municipality" TEXT NOT NULL,
    "pan_image" TEXT,
    "license_image" TEXT,
    "profile_image" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vendor_pkey" PRIMARY KEY ("vendor_id")
);

-- Add vendor support for products
ALTER TABLE "Product" ALTER COLUMN "farmer_id" DROP NOT NULL;
ALTER TABLE "Product" ADD COLUMN "vendor_id" INTEGER;

-- Add vendor support for order items
ALTER TABLE "OrderItem" ALTER COLUMN "farmer_id" DROP NOT NULL;
ALTER TABLE "OrderItem" ADD COLUMN "vendor_id" INTEGER;

-- Indexes
CREATE UNIQUE INDEX "Vendor_user_id_key" ON "Vendor"("user_id");
CREATE INDEX "Product_vendor_id_idx" ON "Product"("vendor_id");
CREATE INDEX "OrderItem_vendor_id_idx" ON "OrderItem"("vendor_id");

-- Foreign keys
ALTER TABLE "Vendor" ADD CONSTRAINT "Vendor_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Product" ADD CONSTRAINT "Product_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "Vendor"("vendor_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "Vendor"("vendor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "CropStatus" AS ENUM ('PLANNED', 'PLANTED', 'GROWING', 'HARVESTING', 'HARVESTED', 'SOLD');

-- DropForeignKey
ALTER TABLE "Device" DROP CONSTRAINT "Device_farmer_id_fkey";

-- DropForeignKey
ALTER TABLE "SensorReading" DROP CONSTRAINT "SensorReading_device_id_fkey";

-- AlterTable
ALTER TABLE "AIRecommendation" ADD COLUMN     "confidence" DOUBLE PRECISION,
ADD COLUMN     "field_id" INTEGER,
ADD COLUMN     "input_data" JSONB;

-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "is_portable" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "crop_id" INTEGER;

-- AlterTable
ALTER TABLE "SensorReading" ADD COLUMN     "field_id" INTEGER;

-- CreateTable
CREATE TABLE "Farm" (
    "farm_id" SERIAL NOT NULL,
    "farmer_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "area" DOUBLE PRECISION,
    "unit" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Farm_pkey" PRIMARY KEY ("farm_id")
);

-- CreateTable
CREATE TABLE "Field" (
    "field_id" SERIAL NOT NULL,
    "farm_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "area" DOUBLE PRECISION,
    "current_device_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Field_pkey" PRIMARY KEY ("field_id")
);

-- CreateTable
CREATE TABLE "DeviceAssignment" (
    "assignment_id" SERIAL NOT NULL,
    "device_id" INTEGER NOT NULL,
    "field_id" INTEGER NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "removed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeviceAssignment_pkey" PRIMARY KEY ("assignment_id")
);

-- CreateTable
CREATE TABLE "Crop" (
    "crop_id" SERIAL NOT NULL,
    "field_id" INTEGER NOT NULL,
    "crop_name" TEXT NOT NULL,
    "variety" TEXT,
    "planting_date" TIMESTAMP(3) NOT NULL,
    "harvest_date" TIMESTAMP(3),
    "status" "CropStatus" NOT NULL DEFAULT 'PLANTED',
    "quantity" DOUBLE PRECISION,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Crop_pkey" PRIMARY KEY ("crop_id")
);

-- CreateIndex
CREATE INDEX "DeviceAssignment_device_id_field_id_idx" ON "DeviceAssignment"("device_id", "field_id");

-- CreateIndex
CREATE INDEX "DeviceAssignment_assigned_at_removed_at_idx" ON "DeviceAssignment"("assigned_at", "removed_at");

-- CreateIndex
CREATE INDEX "SensorReading_device_id_timestamp_idx" ON "SensorReading"("device_id", "timestamp");

-- CreateIndex
CREATE INDEX "SensorReading_field_id_timestamp_idx" ON "SensorReading"("field_id", "timestamp");

-- AddForeignKey
ALTER TABLE "Farm" ADD CONSTRAINT "Farm_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "Farmer"("farmer_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Field" ADD CONSTRAINT "Field_farm_id_fkey" FOREIGN KEY ("farm_id") REFERENCES "Farm"("farm_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Field" ADD CONSTRAINT "Field_current_device_id_fkey" FOREIGN KEY ("current_device_id") REFERENCES "Device"("device_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeviceAssignment" ADD CONSTRAINT "DeviceAssignment_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "Device"("device_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeviceAssignment" ADD CONSTRAINT "DeviceAssignment_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "Field"("field_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Crop" ADD CONSTRAINT "Crop_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "Field"("field_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "Farmer"("farmer_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SensorReading" ADD CONSTRAINT "SensorReading_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "Device"("device_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_crop_id_fkey" FOREIGN KEY ("crop_id") REFERENCES "Crop"("crop_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIRecommendation" ADD CONSTRAINT "AIRecommendation_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "Field"("field_id") ON DELETE CASCADE ON UPDATE CASCADE;

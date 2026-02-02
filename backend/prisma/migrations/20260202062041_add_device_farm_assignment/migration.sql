-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "assigned_farm_id" INTEGER,
ADD COLUMN     "device_type" TEXT;

-- AddForeignKey
ALTER TABLE "Device" ADD CONSTRAINT "Device_assigned_farm_id_fkey" FOREIGN KEY ("assigned_farm_id") REFERENCES "Farm"("farm_id") ON DELETE SET NULL ON UPDATE CASCADE;

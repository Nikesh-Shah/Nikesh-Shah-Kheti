-- CreateTable
CREATE TABLE "CropGuide" (
    "guide_id" SERIAL NOT NULL,
    "crop_name" TEXT NOT NULL,
    "guide_data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CropGuide_pkey" PRIMARY KEY ("guide_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CropGuide_crop_name_key" ON "CropGuide"("crop_name");

-- CreateIndex
CREATE INDEX "CropGuide_crop_name_idx" ON "CropGuide"("crop_name");

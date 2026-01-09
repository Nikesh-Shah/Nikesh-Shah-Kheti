/*
  Warnings:

  - A unique constraint covering the columns `[provides,provider_user_id]` on the table `OAuth` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "OAuth_user_id_key";

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "image_url" TEXT;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "password_hash" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "OAuth_provides_provider_user_id_key" ON "OAuth"("provides", "provider_user_id");

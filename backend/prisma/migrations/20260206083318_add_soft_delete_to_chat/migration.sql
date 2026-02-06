-- AlterTable
ALTER TABLE "Chat" ADD COLUMN     "deleted_by_buyer" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "deleted_by_farmer" BOOLEAN NOT NULL DEFAULT false;

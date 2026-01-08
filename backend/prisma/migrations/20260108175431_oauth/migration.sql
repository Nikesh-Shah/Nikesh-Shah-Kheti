-- CreateTable
CREATE TABLE "OAuth" (
    "OAuth_id" SERIAL NOT NULL,
    "provides" TEXT NOT NULL,
    "provider_user_id" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OAuth_pkey" PRIMARY KEY ("OAuth_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OAuth_user_id_key" ON "OAuth"("user_id");

-- AddForeignKey
ALTER TABLE "OAuth" ADD CONSTRAINT "OAuth_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

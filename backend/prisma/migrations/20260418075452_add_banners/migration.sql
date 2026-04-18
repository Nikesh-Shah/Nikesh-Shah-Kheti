-- CreateTable
CREATE TABLE "Banner" (
    "banner_id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "background_color" TEXT,
    "text_color" TEXT,
    "image_url" TEXT,
    "cta_text" TEXT,
    "cta_link" TEXT,
    "cta_bg_color" TEXT,
    "cta_text_color" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "start_at" TIMESTAMP(3),
    "end_at" TIMESTAMP(3),
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Banner_pkey" PRIMARY KEY ("banner_id")
);

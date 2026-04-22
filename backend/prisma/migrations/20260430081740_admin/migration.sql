-- CreateTable
CREATE TABLE "AboutSettings" (
    "about_id" SERIAL NOT NULL,
    "hero_image_url" TEXT,
    "mission_image_url" TEXT,
    "team_image_url" TEXT,
    "hero_title" TEXT,
    "hero_highlight" TEXT,
    "hero_subtitle" TEXT,
    "mission_title" TEXT,
    "mission_highlight" TEXT,
    "mission_paragraphs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "values_json" JSONB,
    "team_json" JSONB,
    "contact_title" TEXT,
    "contact_subtitle" TEXT,
    "contact_office" TEXT,
    "contact_phone_primary" TEXT,
    "contact_phone_secondary" TEXT,
    "contact_email_primary" TEXT,
    "contact_email_secondary" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutSettings_pkey" PRIMARY KEY ("about_id")
);

import prisma from "../config/prismaClient.js";
import cloudinary from "../config/cloudinary.js";

const uploadAboutImage = async (file, tag) => {
  if (!file) return null;
  const b64 = Buffer.from(file.buffer).toString("base64");
  const dataURI = `data:${file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataURI, {
    folder: "kheti/about",
    resource_type: "image",
    tags: tag ? [tag] : undefined,
  });
  return result.secure_url;
};

const getOrCreateSettings = async () => {
  const existing = await prisma.aboutSettings.findFirst();
  if (existing) return existing;
  return prisma.aboutSettings.create({ data: {} });
};

const parseJsonField = (value) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch (error) {
    return undefined;
  }
};

const parseStringArray = (value) => {
  if (value === undefined || value === null) return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return undefined;
};

export const getAboutSettings = async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.status(200).json(settings);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch about settings", details: error.message });
  }
};

export const updateAboutImages = async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    const heroFile = req.files?.hero_image?.[0];
    const missionFile = req.files?.mission_image?.[0];
    const teamFile = req.files?.team_image?.[0];

    const [heroUrl, missionUrl, teamUrl] = await Promise.all([
      heroFile ? uploadAboutImage(heroFile, "hero") : settings.hero_image_url,
      missionFile ? uploadAboutImage(missionFile, "mission") : settings.mission_image_url,
      teamFile ? uploadAboutImage(teamFile, "team") : settings.team_image_url,
    ]);

    const updated = await prisma.aboutSettings.update({
      where: { about_id: settings.about_id },
      data: {
        hero_image_url: heroUrl,
        mission_image_url: missionUrl,
        team_image_url: teamUrl,
      },
    });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update about images", details: error.message });
  }
};

export const updateAboutContent = async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    const {
      hero_title,
      hero_highlight,
      hero_subtitle,
      mission_title,
      mission_highlight,
      mission_paragraphs,
      values_json,
      team_json,
      contact_title,
      contact_subtitle,
      contact_office,
      contact_phone_primary,
      contact_phone_secondary,
      contact_email_primary,
      contact_email_secondary,
    } = req.body;

    const parsedValues = parseJsonField(values_json);
    const parsedTeam = parseJsonField(team_json);
    const parsedParagraphs = parseStringArray(mission_paragraphs);
    const teamFiles = Array.isArray(req.files) ? req.files : [];
    const hasTeamFiles = teamFiles.length > 0;

    let updatedTeam = Array.isArray(parsedTeam)
      ? [...parsedTeam]
      : Array.isArray(settings.team_json)
      ? [...settings.team_json]
      : undefined;

    if (hasTeamFiles && updatedTeam) {
      await Promise.all(
        teamFiles.map(async (file) => {
          const match = file.fieldname.match(/^team_image_(\d+)$/);
          if (!match) return;
          const index = Number(match[1]);
          if (!Number.isInteger(index) || index < 0 || !updatedTeam[index]) return;
          const imageUrl = await uploadAboutImage(file, `team-${index}`);
          updatedTeam[index] = {
            ...updatedTeam[index],
            image_url: imageUrl,
          };
        })
      );
    }

    const updated = await prisma.aboutSettings.update({
      where: { about_id: settings.about_id },
      data: {
        ...(hero_title !== undefined ? { hero_title } : {}),
        ...(hero_highlight !== undefined ? { hero_highlight } : {}),
        ...(hero_subtitle !== undefined ? { hero_subtitle } : {}),
        ...(mission_title !== undefined ? { mission_title } : {}),
        ...(mission_highlight !== undefined ? { mission_highlight } : {}),
        ...(parsedParagraphs !== undefined
          ? { mission_paragraphs: parsedParagraphs }
          : {}),
        ...(parsedValues !== undefined ? { values_json: parsedValues } : {}),
        ...(updatedTeam !== undefined ? { team_json: updatedTeam } : {}),
        ...(contact_title !== undefined ? { contact_title } : {}),
        ...(contact_subtitle !== undefined ? { contact_subtitle } : {}),
        ...(contact_office !== undefined ? { contact_office } : {}),
        ...(contact_phone_primary !== undefined ? { contact_phone_primary } : {}),
        ...(contact_phone_secondary !== undefined ? { contact_phone_secondary } : {}),
        ...(contact_email_primary !== undefined ? { contact_email_primary } : {}),
        ...(contact_email_secondary !== undefined ? { contact_email_secondary } : {}),
      },
    });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to update about content", details: error.message });
  }
};

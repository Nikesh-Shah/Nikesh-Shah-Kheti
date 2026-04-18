import prisma from '../config/prismaClient.js';
import cloudinary from '../config/cloudinary.js';

const parseDateValue = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const parseBooleanValue = (value) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'boolean') return value;
  const normalized = String(value).toLowerCase();
  return normalized === 'true' || normalized === '1';
};

const uploadBannerImage = async (file) => {
  if (!file) return null;
  const b64 = Buffer.from(file.buffer).toString('base64');
  const dataURI = `data:${file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataURI, {
    folder: 'kheti/banners',
    resource_type: 'image',
  });
  return result.secure_url;
};

export const getActiveBanners = async (req, res) => {
  try {
    const now = new Date();
    const banners = await prisma.banner.findMany({
      where: {
        is_active: true,
        AND: [
          { OR: [{ start_at: null }, { start_at: { lte: now } }] },
          { OR: [{ end_at: null }, { end_at: { gte: now } }] },
        ],
      },
      orderBy: [
        { sort_order: 'asc' },
        { created_at: 'desc' },
      ],
    });

    res.status(200).json(banners);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch active banners', details: error.message });
  }
};

export const getAllBanners = async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: [
        { sort_order: 'asc' },
        { created_at: 'desc' },
      ],
    });
    res.status(200).json(banners);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch banners', details: error.message });
  }
};

export const createBanner = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      background_color,
      text_color,
      cta_text,
      cta_link,
      cta_bg_color,
      cta_text_color,
      is_active,
      start_at,
      end_at,
      sort_order,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const imageUrl = await uploadBannerImage(req.file);

    const banner = await prisma.banner.create({
      data: {
        title,
        subtitle: subtitle || null,
        background_color: background_color || null,
        text_color: text_color || null,
        image_url: imageUrl || null,
        cta_text: cta_text || null,
        cta_link: cta_link || null,
        cta_bg_color: cta_bg_color || null,
        cta_text_color: cta_text_color || null,
        is_active: parseBooleanValue(is_active) ?? true,
        start_at: parseDateValue(start_at),
        end_at: parseDateValue(end_at),
        sort_order: sort_order ? Number(sort_order) : 0,
      },
    });

    res.status(201).json(banner);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create banner', details: error.message });
  }
};

export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.banner.findUnique({
      where: { banner_id: Number(id) },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Banner not found' });
    }

    const {
      title,
      subtitle,
      background_color,
      text_color,
      cta_text,
      cta_link,
      cta_bg_color,
      cta_text_color,
      is_active,
      start_at,
      end_at,
      sort_order,
    } = req.body;

    const imageUrl = req.file ? await uploadBannerImage(req.file) : existing.image_url;

    const banner = await prisma.banner.update({
      where: { banner_id: Number(id) },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(subtitle !== undefined ? { subtitle: subtitle || null } : {}),
        ...(background_color !== undefined ? { background_color: background_color || null } : {}),
        ...(text_color !== undefined ? { text_color: text_color || null } : {}),
        ...(cta_text !== undefined ? { cta_text: cta_text || null } : {}),
        ...(cta_link !== undefined ? { cta_link: cta_link || null } : {}),
        ...(cta_bg_color !== undefined ? { cta_bg_color: cta_bg_color || null } : {}),
        ...(cta_text_color !== undefined ? { cta_text_color: cta_text_color || null } : {}),
        ...(is_active !== undefined ? { is_active: parseBooleanValue(is_active) } : {}),
        ...(start_at !== undefined ? { start_at: parseDateValue(start_at) } : {}),
        ...(end_at !== undefined ? { end_at: parseDateValue(end_at) } : {}),
        ...(sort_order !== undefined ? { sort_order: Number(sort_order) || 0 } : {}),
        image_url: imageUrl,
      },
    });

    res.status(200).json(banner);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update banner', details: error.message });
  }
};

export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.banner.delete({ where: { banner_id: Number(id) } });
    res.status(200).json({ message: 'Banner deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete banner', details: error.message });
  }
};

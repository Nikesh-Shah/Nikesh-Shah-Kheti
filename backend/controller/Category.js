import prisma from '../config/prismaClient.js';
import cloudinary from '../config/cloudinary.js';
import { logCRUD, LogActions, getRequestMetadata } from '../services/loggingService.js';
import { MSG_FAILED_TO_CREATE_CATEGORY, MSG_FAILED_TO_FETCH_CATEGORIES, MSG_CATEGORY_NOT_FOUND,MSG_FAILED_TO_FETCH_CATEGORY,
  MSG_FAILED_TO_UPDATE_CATEGORY, MSG_CATEGORY_DELETED_SUCCESSFULLY, MSG_FAILED_TO_DELETE_CATEGORY
 } from '../constants/message.constants.js';


export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const audience = (req.body.audience || 'BOTH').toUpperCase();
    let image_url = null;

    if (!['FARMER', 'VENDOR', 'BOTH'].includes(audience)) {
      return res.status(400).json({ error: 'Invalid audience. Use FARMER, VENDOR, or BOTH.' });
    }

    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;

      const uploadResult = await cloudinary.uploader.upload(dataURI, {
        folder: 'kheti/categories',
        resource_type: 'auto',
      });

      image_url = uploadResult.secure_url;
    }

    const category = await prisma.category.create({
      data: { name, audience, image_url, description },
    });
    
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.CATEGORY_CREATE, 'Category', category.category_id, `Created category: ${name}`);
    
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_CATEGORY, details: err.message });
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const requestedAudience = req.query.audience?.toUpperCase();
    let where = undefined;

    if (requestedAudience && ['FARMER', 'VENDOR'].includes(requestedAudience)) {
      where = { audience: { in: [requestedAudience, 'BOTH'] } };
    }

    const categories = await prisma.category.findMany({
      where,
      include: { products: true },
    });
    res.status(200).json(categories);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CATEGORIES, details: err.message });
  }
};


export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({
      where: { category_id: Number(id) },
      include: { products: true },
    });
    if (!category) return res.status(404).json({ error: MSG_CATEGORY_NOT_FOUND });
    res.status(200).json(category);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CATEGORY, details: err.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const audience = req.body.audience?.toUpperCase();
    let image_url = undefined;

    if (audience && !['FARMER', 'VENDOR', 'BOTH'].includes(audience)) {
      return res.status(400).json({ error: 'Invalid audience. Use FARMER, VENDOR, or BOTH.' });
    }

    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;

      const uploadResult = await cloudinary.uploader.upload(dataURI, {
        folder: 'kheti/categories',
        resource_type: 'auto',
      });

      image_url = uploadResult.secure_url;
    }

    const updateData = { name, description };
    if (audience) {
      updateData.audience = audience;
    }
    if (image_url) {
      updateData.image_url = image_url;
    }

    const category = await prisma.category.update({
      where: { category_id: Number(id) },
      data: updateData,
    });
    
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.CATEGORY_UPDATE, 'Category', Number(id), `Updated category: ${category.name}`);
    
    res.status(200).json(category);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_CATEGORY, details: err.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findUnique({ where: { category_id: Number(id) } });
    
    await prisma.category.delete({ where: { category_id: Number(id) } });
    
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.CATEGORY_DELETE, 'Category', Number(id), `Deleted category: ${category?.name || 'Unknown'}`);
    
    res.status(200).json({ message: MSG_CATEGORY_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_CATEGORY, details: err.message });
  }
};

import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_CROP,
  MSG_FAILED_TO_FETCH_CROPS,
  MSG_CROP_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_CROP,
  MSG_CROP_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_CROP
} from '../constants/message.constants.js';

export const createCrop = async (req, res) => {
  try {
    const { field_id, crop_name, variety, planting_date, status, notes } = req.body;
    const crop = await prisma.crop.create({
      data: {
        field_id,
        crop_name,
        variety,
        planting_date: new Date(planting_date),
        status: status || 'PLANTED',
        notes,
      },
      include: {
        field: {
          include: { farm: true },
        },
      },
    });
    res.status(201).json({ success: true, data: crop });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_CROP, details: err.message });
  }
};

export const getAllCrops = async (req, res) => {
  try {
    const crops = await prisma.crop.findMany({
      include: {
        field: {
          include: { farm: { include: { farmer: true } } },
        },
        products: true,
      },
      orderBy: { created_at: 'desc' },
    });
    res.status(200).json({ success: true, data: crops });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CROPS, details: err.message });
  }
};

export const getCropById = async (req, res) => {
  try {
    const { id } = req.params;
    const crop = await prisma.crop.findUnique({
      where: { crop_id: Number(id) },
      include: {
        field: {
          include: {
            farm: { include: { farmer: true } },
            current_device: true,
          },
        },
        products: true,
      },
    });
    if (!crop) {
      return res.status(404).json({ error: MSG_CROP_NOT_FOUND });
    }
    res.status(200).json({ success: true, data: crop });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CROPS, details: err.message });
  }
};

export const getCropsByFieldId = async (req, res) => {
  try {
    const { field_id } = req.params;
    const crops = await prisma.crop.findMany({
      where: { field_id: Number(field_id) },
      include: {
        field: true,
        products: true,
      },
      orderBy: { planting_date: 'desc' },
    });
    res.status(200).json({ success: true, data: crops });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CROPS, details: err.message });
  }
};

export const getCropsByFarmerId = async (req, res) => {
  try {
    const { farmer_id } = req.params;
    const crops = await prisma.crop.findMany({
      where: {
        field: {
          farm: {
            farmer_id: Number(farmer_id),
          },
        },
      },
      include: {
        field: {
          include: { farm: true },
        },
        products: true,
      },
      orderBy: { planting_date: 'desc' },
    });
    res.status(200).json({ success: true, data: crops });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_CROPS, details: err.message });
  }
};

export const updateCrop = async (req, res) => {
  try {
    const { id } = req.params;
    const { crop_name, variety, planting_date, harvest_date, status, quantity, notes } = req.body;
    const updateData = {};
    
    if (crop_name !== undefined) updateData.crop_name = crop_name;
    if (variety !== undefined) updateData.variety = variety;
    if (planting_date !== undefined) updateData.planting_date = new Date(planting_date);
    if (harvest_date !== undefined) updateData.harvest_date = new Date(harvest_date);
    if (status !== undefined) updateData.status = status;
    if (quantity !== undefined) updateData.quantity = quantity;
    if (notes !== undefined) updateData.notes = notes;

    const crop = await prisma.crop.update({
      where: { crop_id: Number(id) },
      data: updateData,
      include: {
        field: {
          include: { farm: true },
        },
        products: true,
      },
    });
    res.status(200).json({ success: true, data: crop });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_CROP, details: err.message });
  }
};

export const deleteCrop = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.crop.delete({
      where: { crop_id: Number(id) },
    });
    res.status(200).json({ success: true, message: MSG_CROP_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_CROP, details: err.message });
  }
};

import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_FARM,
  MSG_FAILED_TO_FETCH_FARMS,
  MSG_FARM_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_FARM,
  MSG_FARM_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_FARM
} from '../constants/message.constants.js';

export const createFarm = async (req, res) => {
  try {
    const { farmer_id, name, location, area, area_unit, soil_type, current_crop } = req.body;
    
    // Validate required fields
    if (!farmer_id || !name || !location) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        details: 'farmer_id, name, and location are required' 
      });
    }

    // Verify farmer exists
    const farmerExists = await prisma.farmer.findUnique({
      where: { farmer_id: Number(farmer_id) },
    });

    if (!farmerExists) {
      return res.status(404).json({ 
        error: 'Farmer not found', 
        details: `No farmer found with ID ${farmer_id}` 
      });
    }

    const farm = await prisma.farm.create({
      data: {
        farmer_id: Number(farmer_id),
        name,
        location,
        area: area ? parseFloat(area) : null,
        area_unit: area_unit || 'acres',
        soil_type: soil_type || null,
        current_crop: current_crop || null,
      },
      include: {
        farmer: true,
      },
    });
    res.status(201).json({ success: true, data: farm });
  } catch (err) {
    console.error('Create farm error:', err);
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_FARM, details: err.message });
  }
};

export const getAllFarms = async (req, res) => {
  try {
    const farms = await prisma.farm.findMany({
      include: {
        farmer: true,
      },
    });
    res.status(200).json(farms);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_FARMS, details: err.message });
  }
};

export const getFarmById = async (req, res) => {
  try {
    const { id } = req.params;
    const farm = await prisma.farm.findUnique({
      where: { farm_id: Number(id) },
      include: {
        farmer: true,
      },
    });
    if (!farm) {
      return res.status(404).json({ error: MSG_FARM_NOT_FOUND });
    }
    res.status(200).json(farm);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_FARMS, details: err.message });
  }
};

export const getFarmsByFarmerId = async (req, res) => {
  try {
    const { farmer_id } = req.params;
    const farms = await prisma.farm.findMany({
      where: { farmer_id: Number(farmer_id) },
      include: {
        farmer: true,
      },
      orderBy: { created_at: 'desc' },
    });
    res.status(200).json(farms);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_FARMS, details: err.message });
  }
};

export const updateFarm = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, area, area_unit, soil_type, current_crop } = req.body;
    const updateData = {};
    
    if (name !== undefined) updateData.name = name;
    if (location !== undefined) updateData.location = location;
    if (area !== undefined) updateData.area = parseFloat(area);
    if (area_unit !== undefined) updateData.area_unit = area_unit;
    if (soil_type !== undefined) updateData.soil_type = soil_type;
    if (current_crop !== undefined) updateData.current_crop = current_crop;

    const farm = await prisma.farm.update({
      where: { farm_id: Number(id) },
      data: updateData,
      include: {
        farmer: true,
      },
    });
    res.status(200).json({ success: true, data: farm });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_FARM, details: err.message });
  }
};

export const deleteFarm = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.farm.delete({
      where: { farm_id: Number(id) },
    });
    res.status(200).json({ success: true, message: MSG_FARM_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_FARM, details: err.message });
  }
};

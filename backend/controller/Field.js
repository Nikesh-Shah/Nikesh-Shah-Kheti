import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_FIELD,
  MSG_FAILED_TO_FETCH_FIELDS,
  MSG_FIELD_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_FIELD,
  MSG_FIELD_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_FIELD
} from '../constants/message.constants.js';

export const createField = async (req, res) => {
  try {
    const { farm_id, name, area } = req.body;
    const field = await prisma.field.create({
      data: {
        farm_id,
        name,
        area,
      },
      include: {
        farm: true,
        current_device: true,
      },
    });
    res.status(201).json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_FIELD, details: err.message });
  }
};

export const getAllFields = async (req, res) => {
  try {
    const fields = await prisma.field.findMany({
      include: {
        farm: true,
        current_device: true,
        crops: {
          where: { status: { in: ['PLANTED', 'GROWING'] } },
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
    });
    res.status(200).json({ success: true, data: fields });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_FIELDS, details: err.message });
  }
};

export const getFieldById = async (req, res) => {
  try {
    const { id } = req.params;
    const field = await prisma.field.findUnique({
      where: { field_id: Number(id) },
      include: {
        farm: {
          include: { farmer: true },
        },
        current_device: {
          include: {
            sensor_readings: {
              where: { field_id: Number(id) },
              orderBy: { timestamp: 'desc' },
              take: 10,
            },
          },
        },
        crops: {
          orderBy: { created_at: 'desc' },
        },
        device_assignments: {
          include: { device: true },
          orderBy: { assigned_at: 'desc' },
        },
        ai_recommendations: {
          orderBy: { created_at: 'desc' },
          take: 5,
        },
      },
    });
    if (!field) {
      return res.status(404).json({ error: MSG_FIELD_NOT_FOUND });
    }
    res.status(200).json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_FIELDS, details: err.message });
  }
};

export const getFieldsByFarmId = async (req, res) => {
  try {
    const { farm_id } = req.params;
    const fields = await prisma.field.findMany({
      where: { farm_id: Number(farm_id) },
      include: {
        farm: true,
        current_device: true,
        crops: {
          where: { status: { in: ['PLANTED', 'GROWING'] } },
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
      orderBy: { created_at: 'asc' },
    });
    res.status(200).json({ success: true, data: fields });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_FIELDS, details: err.message });
  }
};

export const assignDeviceToField = async (req, res) => {
  try {
    const { id } = req.params;
    const { device_id } = req.body;

    // Check if device is already assigned elsewhere
    const currentAssignment = await prisma.deviceAssignment.findFirst({
      where: {
        device_id: Number(device_id),
        removed_at: null,
      },
    });

    // If device is already on another field, remove it
    if (currentAssignment) {
      await prisma.deviceAssignment.update({
        where: { assignment_id: currentAssignment.assignment_id },
        data: { removed_at: new Date() },
      });

      await prisma.field.update({
        where: { field_id: currentAssignment.field_id },
        data: { current_device_id: null },
      });
    }

    // Create new assignment
    await prisma.deviceAssignment.create({
      data: {
        device_id: Number(device_id),
        field_id: Number(id),
        assigned_at: new Date(),
      },
    });

    // Update field with new device
    const field = await prisma.field.update({
      where: { field_id: Number(id) },
      data: { current_device_id: Number(device_id) },
      include: {
        farm: true,
        current_device: true,
      },
    });

    res.status(200).json({ success: true, data: field, message: 'Device assigned successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to assign device', details: err.message });
  }
};

export const removeDeviceFromField = async (req, res) => {
  try {
    const { id } = req.params;

    // Find and close current assignment
    const assignment = await prisma.deviceAssignment.findFirst({
      where: {
        field_id: Number(id),
        removed_at: null,
      },
    });

    if (assignment) {
      await prisma.deviceAssignment.update({
        where: { assignment_id: assignment.assignment_id },
        data: { removed_at: new Date() },
      });
    }

    // Update field
    const field = await prisma.field.update({
      where: { field_id: Number(id) },
      data: { current_device_id: null },
      include: {
        farm: true,
        current_device: true,
      },
    });

    res.status(200).json({ success: true, data: field, message: 'Device removed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove device', details: err.message });
  }
};

export const updateField = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, area } = req.body;
    const updateData = {};
    
    if (name !== undefined) updateData.name = name;
    if (area !== undefined) updateData.area = area;

    const field = await prisma.field.update({
      where: { field_id: Number(id) },
      data: updateData,
      include: {
        farm: true,
        current_device: true,
      },
    });
    res.status(200).json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_FIELD, details: err.message });
  }
};

export const deleteField = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.field.delete({
      where: { field_id: Number(id) },
    });
    res.status(200).json({ success: true, message: MSG_FIELD_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_FIELD, details: err.message });
  }
};

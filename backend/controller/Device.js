import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_DEVICE,
  MSG_FAILED_TO_FETCH_DEVICES,
  MSG_DEVICE_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_DEVICE,
  MSG_DEVICE_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_DEVICE
} from '../constants/message.constants.js';

export const createDevice = async (req, res) => {
  try {
    const { farmer_id, unique_hardware_id, device_name, status, last_seen } = req.body;
    const device = await prisma.device.create({
      data: {
        farmer_id,
        unique_hardware_id,
        device_name,
        status,
        last_seen: new Date(last_seen),
      },
      include: { farmer: true },
    });
    res.status(201).json(device);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_DEVICE, details: err.message });
  }
};

export const getAllDevices = async (req, res) => {
  try {
    const devices = await prisma.device.findMany({
      include: { farmer: true, sensor_readings: true },
    });
    res.status(200).json(devices);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_DEVICES, details: err.message });
  }
};

export const getDeviceById = async (req, res) => {
  try {
    const { id } = req.params;
    const device = await prisma.device.findUnique({
      where: { device_id: Number(id) },
      include: { farmer: true, sensor_readings: true },
    });
    if (!device) {
      return res.status(404).json({ error: MSG_DEVICE_NOT_FOUND });
    }
    res.status(200).json(device);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_DEVICES, details: err.message });
  }
};

export const getDevicesByFarmerId = async (req, res) => {
  try {
    const { farmer_id } = req.params;
    const devices = await prisma.device.findMany({
      where: { farmer_id: Number(farmer_id) },
      include: { farmer: true, sensor_readings: true },
    });
    res.status(200).json(devices);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_DEVICES, details: err.message });
  }
};

export const getDeviceByHardwareId = async (req, res) => {
  try {
    const { hardware_id } = req.params;
    const device = await prisma.device.findUnique({
      where: { unique_hardware_id: hardware_id },
      include: { farmer: true, sensor_readings: true },
    });
    if (!device) {
      return res.status(404).json({ error: MSG_DEVICE_NOT_FOUND });
    }
    res.status(200).json(device);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_DEVICES, details: err.message });
  }
};

export const updateDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const { device_name, status, last_seen } = req.body;
    const updateData = {};
    
    if (device_name !== undefined) updateData.device_name = device_name;
    if (status !== undefined) updateData.status = status;
    if (last_seen !== undefined) updateData.last_seen = new Date(last_seen);

    const device = await prisma.device.update({
      where: { device_id: Number(id) },
      data: updateData,
      include: { farmer: true },
    });
    res.status(200).json(device);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_DEVICE, details: err.message });
  }
};

export const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.device.delete({
      where: { device_id: Number(id) },
    });
    res.status(200).json({ message: MSG_DEVICE_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_DEVICE, details: err.message });
  }
};

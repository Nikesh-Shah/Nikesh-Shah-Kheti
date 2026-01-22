import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_SENSOR_READING,
  MSG_FAILED_TO_FETCH_SENSOR_READINGS,
  MSG_SENSOR_READING_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_SENSOR_READING,
  MSG_SENSOR_READING_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_SENSOR_READING
} from '../constants/message.constants.js';

export const createSensorReading = async (req, res) => {
  try {
    const { device_id, timestamp, nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;
    const sensorReading = await prisma.sensorReading.create({
      data: {
        device_id,
        timestamp: new Date(timestamp),
        nitrogen,
        phosphorus,
        potassium,
        temperature,
        humidity,
        ph,
        rainfall,
      },
      include: { device: true },
    });
    res.status(201).json(sensorReading);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_CREATE_SENSOR_READING, details: err.message });
  }
};

export const getAllSensorReadings = async (req, res) => {
  try {
    const sensorReadings = await prisma.sensorReading.findMany({
      include: { device: { include: { farmer: true } } },
      orderBy: { timestamp: 'desc' },
    });
    res.status(200).json(sensorReadings);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_SENSOR_READINGS, details: err.message });
  }
};

export const getSensorReadingById = async (req, res) => {
  try {
    const { id } = req.params;
    const sensorReading = await prisma.sensorReading.findUnique({
      where: { reading_id: Number(id) },
      include: { device: { include: { farmer: true } } },
    });
    if (!sensorReading) {
      return res.status(404).json({ error: MSG_SENSOR_READING_NOT_FOUND });
    }
    res.status(200).json(sensorReading);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_SENSOR_READINGS, details: err.message });
  }
};

export const getSensorReadingsByDeviceId = async (req, res) => {
  try {
    const { device_id } = req.params;
    const { limit, startDate, endDate } = req.query;
    
    const where = { device_id: Number(device_id) };
    
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = new Date(startDate);
      if (endDate) where.timestamp.lte = new Date(endDate);
    }

    const sensorReadings = await prisma.sensorReading.findMany({
      where,
      include: { device: { include: { farmer: true } } },
      orderBy: { timestamp: 'desc' },
      take: limit ? Number(limit) : undefined,
    });
    res.status(200).json(sensorReadings);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_SENSOR_READINGS, details: err.message });
  }
};

export const getLatestSensorReading = async (req, res) => {
  try {
    const { device_id } = req.params;
    const sensorReading = await prisma.sensorReading.findFirst({
      where: { device_id: Number(device_id) },
      include: { device: { include: { farmer: true } } },
      orderBy: { timestamp: 'desc' },
    });
    if (!sensorReading) {
      return res.status(404).json({ error: MSG_SENSOR_READING_NOT_FOUND });
    }
    res.status(200).json(sensorReading);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_FETCH_SENSOR_READINGS, details: err.message });
  }
};

export const updateSensorReading = async (req, res) => {
  try {
    const { id } = req.params;
    const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;
    
    const updateData = {};
    if (nitrogen !== undefined) updateData.nitrogen = nitrogen;
    if (phosphorus !== undefined) updateData.phosphorus = phosphorus;
    if (potassium !== undefined) updateData.potassium = potassium;
    if (temperature !== undefined) updateData.temperature = temperature;
    if (humidity !== undefined) updateData.humidity = humidity;
    if (ph !== undefined) updateData.ph = ph;
    if (rainfall !== undefined) updateData.rainfall = rainfall;

    const sensorReading = await prisma.sensorReading.update({
      where: { reading_id: Number(id) },
      data: updateData,
      include: { device: { include: { farmer: true } } },
    });
    res.status(200).json(sensorReading);
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_UPDATE_SENSOR_READING, details: err.message });
  }
};

export const deleteSensorReading = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.sensorReading.delete({
      where: { reading_id: Number(id) },
    });
    res.status(200).json({ message: MSG_SENSOR_READING_DELETED_SUCCESSFULLY });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_DELETE_SENSOR_READING, details: err.message });
  }
};

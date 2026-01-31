import prisma from '../config/prismaClient.js';
import { getIO } from '../config/socket.js';
import {
  MSG_FAILED_TO_CREATE_SENSOR_READING,
  MSG_FAILED_TO_FETCH_SENSOR_READINGS,
  MSG_SENSOR_READING_NOT_FOUND,
  MSG_FAILED_TO_UPDATE_SENSOR_READING,
  MSG_SENSOR_READING_DELETED_SUCCESSFULLY,
  MSG_FAILED_TO_DELETE_SENSOR_READING
} from '../constants/message.constants.js';

// Helper function to check critical conditions
const checkCriticalConditions = (sensorReading) => {
  const alerts = [];
  const { temperature, humidity, ph, nitrogen, phosphorus, potassium, device } = sensorReading;

  // Critical temperature ranges
  if (temperature < 10) {
    alerts.push({
      type: 'critical',
      severity: 'high',
      message: `Critical: Temperature too low (${temperature.toFixed(1)}°C) in ${device.device_name}`,
      field: 'temperature',
      value: temperature,
      deviceName: device.device_name,
    });
  } else if (temperature > 40) {
    alerts.push({
      type: 'critical',
      severity: 'high',
      message: `Critical: Temperature too high (${temperature.toFixed(1)}°C) in ${device.device_name}`,
      field: 'temperature',
      value: temperature,
      deviceName: device.device_name,
    });
  }

  // Critical humidity ranges
  if (humidity < 30) {
    alerts.push({
      type: 'critical',
      severity: 'high',
      message: `Critical: Humidity too low (${humidity.toFixed(1)}%) in ${device.device_name}`,
      field: 'humidity',
      value: humidity,
      deviceName: device.device_name,
    });
  } else if (humidity > 90) {
    alerts.push({
      type: 'warning',
      severity: 'medium',
      message: `Warning: Humidity very high (${humidity.toFixed(1)}%) in ${device.device_name}`,
      field: 'humidity',
      value: humidity,
      deviceName: device.device_name,
    });
  }

  // Critical pH ranges
  if (ph < 5.5) {
    alerts.push({
      type: 'critical',
      severity: 'high',
      message: `Critical: Soil pH too acidic (${ph.toFixed(1)}) in ${device.device_name}`,
      field: 'ph',
      value: ph,
      deviceName: device.device_name,
    });
  } else if (ph > 7.5) {
    alerts.push({
      type: 'critical',
      severity: 'high',
      message: `Critical: Soil pH too alkaline (${ph.toFixed(1)}) in ${device.device_name}`,
      field: 'ph',
      value: ph,
      deviceName: device.device_name,
    });
  }

  // Low nutrient warnings
  if (nitrogen < 20) {
    alerts.push({
      type: 'warning',
      severity: 'medium',
      message: `Warning: Low nitrogen levels (${nitrogen.toFixed(1)}) in ${device.device_name}`,
      field: 'nitrogen',
      value: nitrogen,
      deviceName: device.device_name,
    });
  }

  if (phosphorus < 15) {
    alerts.push({
      type: 'warning',
      severity: 'medium',
      message: `Warning: Low phosphorus levels (${phosphorus.toFixed(1)}) in ${device.device_name}`,
      field: 'phosphorus',
      value: phosphorus,
      deviceName: device.device_name,
    });
  }

  if (potassium < 20) {
    alerts.push({
      type: 'warning',
      severity: 'medium',
      message: `Warning: Low potassium levels (${potassium.toFixed(1)}) in ${device.device_name}`,
      field: 'potassium',
      value: potassium,
      deviceName: device.device_name,
    });
  }

  return alerts;
};

export const createSensorReading = async (req, res) => {
  try {
    const { device_id, timestamp, nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;
    
    // Find which field this device is currently assigned to
    const currentAssignment = await prisma.deviceAssignment.findFirst({
      where: {
        device_id: Number(device_id),
        removed_at: null,
      },
    });

    const sensorReading = await prisma.sensorReading.create({
      data: {
        device_id: Number(device_id),
        field_id: currentAssignment?.field_id || null,
        timestamp: new Date(timestamp),
        nitrogen,
        phosphorus,
        potassium,
        temperature,
        humidity,
        ph,
        rainfall,
      },
      include: { 
        device: {
          include: {
            farmer: {
              include: {
                user: true
              }
            }
          }
        }
      },
    });

    // Check for critical conditions and send real-time alerts
    const alerts = checkCriticalConditions(sensorReading);
    
    if (alerts.length > 0) {
      const io = getIO();
      const farmerId = sensorReading.device.farmer.user_id;
      
      // Send each alert as a separate notification
      alerts.forEach(alert => {
        io.to(`user:${farmerId}`).emit('sensor:alert', {
          ...alert,
          deviceId: device_id,
          timestamp: new Date(),
          readingId: sensorReading.reading_id,
        });
        
        // Also emit as general notification
        io.to(`user:${farmerId}`).emit('notification', {
          type: alert.type,
          title: alert.type === 'critical' ? '🚨 Critical Alert' : '⚠️ Warning',
          message: alert.message,
          createdAt: new Date(),
          data: {
            deviceId: device_id,
            field: alert.field,
            value: alert.value,
          }
        });
      });

      console.log(`🚨 Sent ${alerts.length} alert(s) to farmer ${farmerId}`);
    }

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

export const getLatestSensorReadingByFieldId = async (req, res) => {
  try {
    const { field_id } = req.params;
    const sensorReading = await prisma.sensorReading.findFirst({
      where: { field_id: Number(field_id) },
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

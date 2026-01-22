import prisma from '../config/prismaClient.js';

export const registerDevice = async (farmer_id, unique_hardware_id, device_name) => {
  const existingDevice = await prisma.device.findUnique({
    where: { unique_hardware_id },
  });

  if (existingDevice) {
    throw new Error('Device with this hardware ID already exists');
  }

  return await prisma.device.create({
    data: {
      farmer_id,
      unique_hardware_id,
      device_name,
      status: 'ACTIVE',
      last_seen: new Date(),
    },
  });
};

export const updateDeviceLastSeen = async (device_id) => {
  return await prisma.device.update({
    where: { device_id },
    data: { last_seen: new Date() },
  });
};

export const updateDeviceStatus = async (device_id, status) => {
  return await prisma.device.update({
    where: { device_id },
    data: { status },
  });
};

export const getDevicesByFarmer = async (farmer_id) => {
  return await prisma.device.findMany({
    where: { farmer_id },
    include: {
      sensor_readings: {
        orderBy: { timestamp: 'desc' },
        take: 1,
      },
    },
  });
};

export const getDeviceWithReadings = async (device_id, limit = 100) => {
  return await prisma.device.findUnique({
    where: { device_id },
    include: {
      farmer: true,
      sensor_readings: {
        orderBy: { timestamp: 'desc' },
        take: limit,
      },
    },
  });
};

export const checkDeviceOwnership = async (device_id, farmer_id) => {
  const device = await prisma.device.findUnique({
    where: { device_id },
  });

  return device && device.farmer_id === farmer_id;
};

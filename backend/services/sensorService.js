import prisma from '../config/prismaClient.js';

export const recordSensorReading = async (device_id, sensorData) => {
  const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = sensorData;

  // Update device last_seen
  await prisma.device.update({
    where: { device_id },
    data: { last_seen: new Date() },
  });

  return await prisma.sensorReading.create({
    data: {
      device_id,
      timestamp: new Date(),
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
};

export const getReadingsByDateRange = async (device_id, startDate, endDate) => {
  return await prisma.sensorReading.findMany({
    where: {
      device_id,
      timestamp: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: { timestamp: 'desc' },
  });
};

export const getAverageReadings = async (device_id, hours = 24) => {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  
  const readings = await prisma.sensorReading.findMany({
    where: {
      device_id,
      timestamp: { gte: since },
    },
  });

  if (readings.length === 0) {
    return null;
  }

  const averages = {
    nitrogen: 0,
    phosphorus: 0,
    potassium: 0,
    temperature: 0,
    humidity: 0,
    ph: 0,
    rainfall: 0,
    count: readings.length,
  };

  readings.forEach((reading) => {
    averages.nitrogen += reading.nitrogen;
    averages.phosphorus += reading.phosphorus;
    averages.potassium += reading.potassium;
    averages.temperature += reading.temperature;
    averages.humidity += reading.humidity;
    averages.ph += reading.ph;
    averages.rainfall += reading.rainfall;
  });

  Object.keys(averages).forEach((key) => {
    if (key !== 'count') {
      averages[key] = averages[key] / readings.length;
    }
  });

  return averages;
};

export const getLatestReadingForDevice = async (device_id) => {
  return await prisma.sensorReading.findFirst({
    where: { device_id },
    orderBy: { timestamp: 'desc' },
    include: { device: { include: { farmer: true } } },
  });
};

export const getReadingsForPrediction = async (device_id) => {
  const latest = await getLatestReadingForDevice(device_id);
  
  if (!latest) {
    return null;
  }

  return {
    nitrogen: latest.nitrogen,
    phosphorus: latest.phosphorus,
    potassium: latest.potassium,
    temperature: latest.temperature,
    humidity: latest.humidity,
    ph: latest.ph,
    rainfall: latest.rainfall,
  };
};

import cron from 'node-cron';
import prisma from '../config/prismaClient.js';

const OFFLINE_THRESHOLD_MINUTES = 1;
let isHealthCheckRunning = false;

const isPrismaConnectivityError = (error) =>
  (error?.code && ['ETIMEDOUT', 'P1001'].includes(error.code)) ||
  String(error?.message || '').toUpperCase().includes('ETIMEDOUT');

const runDeviceHealthCheck = async (retries = 1) => {
  const thresholdDate = new Date(Date.now() - OFFLINE_THRESHOLD_MINUTES * 60 * 1000);

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const result = await prisma.device.updateMany({
        where: {
          last_seen: { lt: thresholdDate },
          status: { not: 'OFFLINE' },
        },
        data: {
          status: 'OFFLINE',
        },
      });

      if (result.count > 0) {
        console.log(`[DeviceHealthCheck] Marked ${result.count} device(s) OFFLINE due to inactivity.`);
      }

      return;
    } catch (error) {
      const canRetry = attempt < retries;
      if (isPrismaConnectivityError(error) && canRetry) {
        continue;
      }

      if (isPrismaConnectivityError(error)) {
        console.warn('[DeviceHealthCheck] Database temporarily unavailable. Skipping this cycle.');
        return;
      }

      throw error;
    }
  }
};

export const startDeviceHealthCheckJob = () => {
  cron.schedule('* * * * *', () => {
    if (isHealthCheckRunning) {
      return;
    }

    isHealthCheckRunning = true;

    runDeviceHealthCheck().catch((err) => {
      console.error('[DeviceHealthCheck] Error:', err.message);
    }).finally(() => {
      isHealthCheckRunning = false;
    });
  });
};

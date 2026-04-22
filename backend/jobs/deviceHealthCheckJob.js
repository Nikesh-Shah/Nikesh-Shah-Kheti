import cron from 'node-cron';
import prisma from '../config/prismaClient.js';

const OFFLINE_THRESHOLD_MINUTES = 1;
const PLAN_LIMIT_PAUSE_MINUTES = 180;
let isHealthCheckRunning = false;
let pausedUntil = null;

const isPrismaConnectivityError = (error) =>
  (error?.code && ['ETIMEDOUT', 'P1001'].includes(error.code)) ||
  String(error?.message || '').toUpperCase().includes('ETIMEDOUT');

const isPrismaPlanRestrictionError = (error) => {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('planlimitreached') || message.includes('account has restrictions');
};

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

      if (pausedUntil) {
        console.info('[DeviceHealthCheck] Database access restored. Resuming regular health checks.');
        pausedUntil = null;
      }

      return;
    } catch (error) {
      const canRetry = attempt < retries;

      if (isPrismaPlanRestrictionError(error)) {
        pausedUntil = new Date(Date.now() + PLAN_LIMIT_PAUSE_MINUTES * 60 * 1000);
        console.warn(
          `[DeviceHealthCheck] Prisma account restriction detected (planLimitReached). Pausing checks until ${pausedUntil.toISOString()}.`
        );
        return;
      }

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

    if (pausedUntil && Date.now() < pausedUntil.getTime()) {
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

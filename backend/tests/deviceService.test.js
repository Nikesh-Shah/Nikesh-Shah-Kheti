import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  device: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));

let registerDevice;
let checkDeviceOwnership;

beforeAll(async () => {
  const mod = await import('../services/deviceService.js');
  registerDevice = mod.registerDevice;
  checkDeviceOwnership = mod.checkDeviceOwnership;
});

beforeEach(() => {
  Object.values(mockPrisma.device).forEach((fn) => fn.mockReset());
});

describe('deviceService', () => {
  test('registerDevice throws when hardware id already exists', async () => {
    mockPrisma.device.findUnique.mockResolvedValueOnce({ device_id: 1 });

    await expect(registerDevice(10, 'HW-1', 'Device')).rejects.toThrow('Device with this hardware ID already exists');
  });

  test('checkDeviceOwnership returns true for matching farmer id', async () => {
    mockPrisma.device.findUnique.mockResolvedValueOnce({ farmer_id: 7 });

    const result = await checkDeviceOwnership(4, 7);
    expect(result).toBe(true);
  });
});

import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  device: { update: jest.fn() },
  sensorReading: { create: jest.fn(), findMany: jest.fn(), findFirst: jest.fn() },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));

let getAverageReadings;
let getReadingsForPrediction;

beforeAll(async () => {
  const mod = await import('../services/sensorService.js');
  getAverageReadings = mod.getAverageReadings;
  getReadingsForPrediction = mod.getReadingsForPrediction;
});

beforeEach(() => {
  Object.values(mockPrisma).forEach((group) => Object.values(group).forEach((fn) => fn.mockReset()));
});

describe('sensorService', () => {
  test('getAverageReadings returns null when no readings found', async () => {
    mockPrisma.sensorReading.findMany.mockResolvedValueOnce([]);

    const result = await getAverageReadings(1, 24);
    expect(result).toBeNull();
  });

  test('getAverageReadings calculates averages', async () => {
    mockPrisma.sensorReading.findMany.mockResolvedValueOnce([
      { nitrogen: 10, phosphorus: 20, potassium: 30, temperature: 25, humidity: 60, ph: 6.5, rainfall: 5 },
      { nitrogen: 20, phosphorus: 30, potassium: 40, temperature: 27, humidity: 70, ph: 7.5, rainfall: 7 },
    ]);

    const result = await getAverageReadings(1, 24);

    expect(result.count).toBe(2);
    expect(result.nitrogen).toBe(15);
    expect(result.rainfall).toBe(6);
  });

  test('getReadingsForPrediction maps latest reading', async () => {
    mockPrisma.sensorReading.findFirst.mockResolvedValueOnce({
      nitrogen: 11,
      phosphorus: 22,
      potassium: 33,
      temperature: 24,
      humidity: 65,
      ph: 6.8,
      rainfall: 4,
    });

    const result = await getReadingsForPrediction(1);

    expect(result).toEqual({
      nitrogen: 11,
      phosphorus: 22,
      potassium: 33,
      temperature: 24,
      humidity: 65,
      ph: 6.8,
      rainfall: 4,
    });
  });
});

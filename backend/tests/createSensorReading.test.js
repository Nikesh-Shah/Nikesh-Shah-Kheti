import { jest } from '@jest/globals';

const mockPrisma = {
  $transaction: jest.fn(),
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

const mockIo = {
  to: jest.fn(() => ({ emit: jest.fn() })),
};

jest.unstable_mockModule('../config/socket.js', () => ({
  getIO: jest.fn(() => mockIo),
}));

const { createSensorReading } = await import('../controller/SensorReading.js');
const { MSG_FAILED_TO_CREATE_SENSOR_READING } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('sensor reading controller - createSensorReading', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a sensor reading', async () => {
    const req = {
      body: {
        device_id: '2',
        nitrogen: 10,
        phosphorus: 20,
        potassium: 30,
        temperature: 25,
        humidity: 60,
        ph: 6.5,
        rainfall: 100,
      },
    };
    const res = makeRes();

    mockPrisma.$transaction.mockImplementation(async (callback) => {
      const tx = {
        deviceAssignment: {
          findFirst: jest.fn().mockResolvedValue({ field_id: 11 }),
        },
        device: {
          update: jest.fn().mockResolvedValue({ device_id: 2 }),
        },
        sensorReading: {
          create: jest.fn().mockResolvedValue({
            reading_id: 1,
            device_id: 2,
            nitrogen: 10,
            phosphorus: 20,
            potassium: 30,
            temperature: 25,
            humidity: 60,
            ph: 6.5,
            rainfall: 100,
            device: { device_name: 'Sensor A', farmer: { user_id: 5 } },
          }),
        },
      };

      return callback(tx);
    });

    await createSensorReading(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        reading_id: 1,
        device_id: 2,
      })
    );
  });

  it('rejects invalid device id', async () => {
    const req = {
      body: {
        device_id: '0',
      },
    };
    const res = makeRes();

    await createSensorReading(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Invalid device_id',
      })
    );
  });

  it('handles create errors', async () => {
    const req = {
      body: {
        device_id: '2',
        nitrogen: 10,
        phosphorus: 20,
        potassium: 30,
        temperature: 25,
        humidity: 60,
        ph: 6.5,
        rainfall: 100,
      },
    };
    const res = makeRes();

    mockPrisma.$transaction.mockRejectedValue(new Error('db error'));

    await createSensorReading(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_CREATE_SENSOR_READING,
      })
    );
  });
});

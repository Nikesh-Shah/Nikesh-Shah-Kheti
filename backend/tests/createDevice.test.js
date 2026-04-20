import { jest } from '@jest/globals';

const mockPrisma = {
  device: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

const { createDevice } = await import('../controller/Device.js');
const { MSG_FAILED_TO_CREATE_DEVICE } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('device controller - createDevice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a device', async () => {
    const req = {
      body: {
        farmer_id: '5',
        unique_hardware_id: 'HW-001',
        device_name: 'Soil Sensor',
        status: 'OFFLINE',
      },
    };
    const res = makeRes();

    mockPrisma.device.create.mockResolvedValue({
      device_id: 1,
      farmer_id: 5,
      unique_hardware_id: 'HW-001',
      device_name: 'Soil Sensor',
      status: 'OFFLINE',
    });

    await createDevice(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          device_id: 1,
          unique_hardware_id: 'HW-001',
        }),
      })
    );
  });

  it('rejects missing required fields', async () => {
    const req = {
      body: {
        farmer_id: '5',
        device_name: 'Soil Sensor',
      },
    };
    const res = makeRes();

    await createDevice(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Missing required fields',
      })
    );
  });

  it('handles create errors', async () => {
    const req = {
      body: {
        farmer_id: '5',
        unique_hardware_id: 'HW-001',
        device_name: 'Soil Sensor',
      },
    };
    const res = makeRes();

    mockPrisma.device.create.mockRejectedValue(new Error('db error'));

    await createDevice(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_CREATE_DEVICE,
      })
    );
  });
});

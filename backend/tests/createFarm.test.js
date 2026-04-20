import { jest } from '@jest/globals';

const mockPrisma = {
  farmer: {
    findUnique: jest.fn(),
  },
  farm: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

const { createFarm } = await import('../controller/Farm.js');
const { MSG_FAILED_TO_CREATE_FARM } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('farm controller - createFarm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a farm when farmer exists', async () => {
    const req = {
      body: {
        farmer_id: '7',
        name: 'Green Field',
        location: 'Lalitpur',
        area: '2.5',
        area_unit: 'acres',
      },
    };
    const res = makeRes();

    mockPrisma.farmer.findUnique.mockResolvedValue({ farmer_id: 7 });
    mockPrisma.farm.create.mockResolvedValue({
      farm_id: 1,
      farmer_id: 7,
      name: 'Green Field',
      location: 'Lalitpur',
    });

    await createFarm(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({ farm_id: 1, farmer_id: 7 }),
      })
    );
  });

  it('rejects missing required fields', async () => {
    const req = {
      body: {
        farmer_id: '7',
        location: 'Lalitpur',
      },
    };
    const res = makeRes();

    await createFarm(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Missing required fields',
      })
    );
  });

  it('returns 404 when farmer is not found', async () => {
    const req = {
      body: {
        farmer_id: '7',
        name: 'Green Field',
        location: 'Lalitpur',
      },
    };
    const res = makeRes();

    mockPrisma.farmer.findUnique.mockResolvedValue(null);

    await createFarm(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Farmer not found',
      })
    );
  });

  it('handles create errors', async () => {
    const req = {
      body: {
        farmer_id: '7',
        name: 'Green Field',
        location: 'Lalitpur',
      },
    };
    const res = makeRes();

    mockPrisma.farmer.findUnique.mockResolvedValue({ farmer_id: 7 });
    mockPrisma.farm.create.mockRejectedValue(new Error('db error'));

    await createFarm(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_CREATE_FARM,
      })
    );
  });
});

import { jest } from '@jest/globals';

const mockPrisma = {
  farm: {
    update: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

const { updateFarm } = await import('../controller/Farm.js');
const { MSG_FAILED_TO_UPDATE_FARM } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('farm controller - updateFarm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('updates a farm', async () => {
    const req = {
      params: { id: '3' },
      body: {
        name: 'Updated Farm',
        area: '4.5',
      },
    };
    const res = makeRes();

    mockPrisma.farm.update.mockResolvedValue({
      farm_id: 3,
      name: 'Updated Farm',
      area: 4.5,
    });

    await updateFarm(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({ farm_id: 3, name: 'Updated Farm' }),
      })
    );
  });

  it('handles update errors', async () => {
    const req = {
      params: { id: '3' },
      body: {
        name: 'Updated Farm',
      },
    };
    const res = makeRes();

    mockPrisma.farm.update.mockRejectedValue(new Error('db error'));

    await updateFarm(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_UPDATE_FARM,
      })
    );
  });
});

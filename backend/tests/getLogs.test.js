import { jest } from '@jest/globals';

const mockPrisma = {
  activityLog: {
    findMany: jest.fn(),
    count: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../services/loggingService.js', () => ({
  LogActions: {},
}));

const { getLogs } = await import('../controller/Log.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('log controller - getLogs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns formatted logs with pagination', async () => {
    const req = {
      query: { page: '1', limit: '2', search: 'created' },
    };
    const res = makeRes();

    mockPrisma.activityLog.findMany.mockResolvedValue([
      {
        log_id: 1,
        details: 'Created farm',
        user: {
          email: 'farmer@example.com',
          role: 'FARMER',
          farmer: { first_name: 'Ram', last_name: 'Thapa' },
          buyer: null,
        },
      },
      {
        log_id: 2,
        details: 'System task',
        user: null,
      },
    ]);
    mockPrisma.activityLog.count.mockResolvedValue(2);

    await getLogs(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.arrayContaining([
          expect.objectContaining({ log_id: 1, user_name: 'Ram Thapa' }),
          expect.objectContaining({ log_id: 2, user_name: 'System' }),
        ]),
        pagination: expect.objectContaining({
          page: 1,
          limit: 2,
          total: 2,
          totalPages: 1,
        }),
      })
    );
  });

  it('handles errors', async () => {
    const req = { query: {} };
    const res = makeRes();

    mockPrisma.activityLog.findMany.mockRejectedValue(new Error('db error'));

    await getLogs(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Failed to fetch activity logs',
      })
    );
  });
});

import { jest } from '@jest/globals';

const mockPrisma = {
  activityLog: {
    deleteMany: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../services/loggingService.js', () => ({
  LogActions: {},
}));

const { cleanupLogs } = await import('../controller/Log.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('log controller - cleanupLogs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deletes old log entries', async () => {
    const req = { query: { daysToKeep: '30' } };
    const res = makeRes();

    mockPrisma.activityLog.deleteMany.mockResolvedValue({ count: 5 });

    await cleanupLogs(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        deletedCount: 5,
      })
    );
  });

  it('handles cleanup errors', async () => {
    const req = { query: {} };
    const res = makeRes();

    mockPrisma.activityLog.deleteMany.mockRejectedValue(new Error('db error'));

    await cleanupLogs(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Failed to cleanup logs',
      })
    );
  });
});

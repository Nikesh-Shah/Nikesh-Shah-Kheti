import { jest } from '@jest/globals';

jest.unstable_mockModule('../services/mlService.js', () => ({
  predictCrop: jest.fn(),
  checkMLHealth: jest.fn(),
}));

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: {},
}));

jest.unstable_mockModule('@google/genai', () => ({
  GoogleGenAI: class GoogleGenAIMock {},
}));

const { getMLServiceStatus } = await import('../controller/ml.js');
const { checkMLHealth } = await import('../services/mlService.js');
const { MSG_ML_SERVICE_UNAVAILABLE } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('ml controller - getMLServiceStatus', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns online status when ML service is healthy', async () => {
    const req = {};
    const res = makeRes();

    checkMLHealth.mockResolvedValue({ ok: true });

    await getMLServiceStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          status: 'online',
        }),
      })
    );
  });

  it('returns offline status when ML service fails', async () => {
    const req = {};
    const res = makeRes();

    checkMLHealth.mockRejectedValue(new Error('down'));

    await getMLServiceStatus(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          status: 'offline',
          message: MSG_ML_SERVICE_UNAVAILABLE,
        }),
      })
    );
  });
});

import { jest } from '@jest/globals';

const mockPrisma = {
  payment: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../services/esewaService.js', () => ({
  initiateEsewaPayment: jest.fn(),
  verifyEsewaPayment: jest.fn(),
  checkTransactionStatus: jest.fn(),
}));

jest.unstable_mockModule('../services/notificationService.js', () => ({
  notifyPaymentStatus: jest.fn(),
}));

jest.unstable_mockModule('../services/loggingService.js', () => ({
  logTransaction: jest.fn(),
  LogActions: {},
  getRequestMetadata: jest.fn(() => ({ ipAddress: '127.0.0.1' })),
}));

const { createPayment } = await import('../controller/Payment.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('payment controller - createPayment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a payment', async () => {
    const req = {
      body: {
        order_id: 5,
        payment_method: 'cash',
        amount: 100,
        status: 'PENDING',
      },
    };
    const res = makeRes();

    mockPrisma.payment.create.mockResolvedValue({
      payment_id: 1,
      order_id: 5,
      payment_method: 'cash',
      amount: 100,
      status: 'PENDING',
    });

    await createPayment(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        payment_id: 1,
        order_id: 5,
      })
    );
  });

  it('handles create errors', async () => {
    const req = {
      body: {
        order_id: 5,
        payment_method: 'cash',
        amount: 100,
        status: 'PENDING',
      },
    };
    const res = makeRes();

    mockPrisma.payment.create.mockRejectedValue(new Error('db error'));

    await createPayment(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Failed to create payment',
      })
    );
  });
});

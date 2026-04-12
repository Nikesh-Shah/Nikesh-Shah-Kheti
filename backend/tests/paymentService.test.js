import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  order: { findUnique: jest.fn(), update: jest.fn() },
  payment: { create: jest.fn(), update: jest.fn(), findMany: jest.fn() },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));

let createPaymentForOrder;
let updatePaymentStatus;
let verifyPaymentAmount;

beforeAll(async () => {
  const mod = await import('../services/paymentService.js');
  createPaymentForOrder = mod.createPaymentForOrder;
  updatePaymentStatus = mod.updatePaymentStatus;
  verifyPaymentAmount = mod.verifyPaymentAmount;
});

beforeEach(() => {
  Object.values(mockPrisma).forEach((group) => Object.values(group).forEach((fn) => fn.mockReset()));
});

describe('paymentService', () => {
  test('createPaymentForOrder throws when order is missing', async () => {
    mockPrisma.order.findUnique.mockResolvedValueOnce(null);

    await expect(createPaymentForOrder(12, 'ESEWA', 100)).rejects.toThrow('Order not found');
  });

  test('updatePaymentStatus COMPLETED updates order to CONFIRMED', async () => {
    mockPrisma.payment.update.mockResolvedValueOnce({ payment_id: 9, order_id: 44 });
    mockPrisma.order.update.mockResolvedValueOnce({ order_id: 44, status: 'CONFIRMED' });

    await updatePaymentStatus(9, 'COMPLETED');

    expect(mockPrisma.order.update).toHaveBeenCalledWith({
      where: { order_id: 44 },
      data: { status: 'CONFIRMED' },
    });
  });

  test('verifyPaymentAmount compares against order total', async () => {
    mockPrisma.order.findUnique.mockResolvedValueOnce({ total_amount: 1000 });

    const ok = await verifyPaymentAmount(5, 1000);
    expect(ok).toBe(true);
  });
});

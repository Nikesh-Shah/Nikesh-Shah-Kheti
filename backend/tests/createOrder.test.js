import { jest } from '@jest/globals';

const mockPrisma = {
  product: {
    findUnique: jest.fn(),
  },
  order: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../services/notificationService.js', () => ({
  notifyFarmerNewOrder: jest.fn(),
  notifyVendorNewOrder: jest.fn(),
  notifyBuyerOrderStatus: jest.fn(),
}));

jest.unstable_mockModule('../services/loggingService.js', () => ({
  logTransaction: jest.fn(),
  LogActions: {
    ORDER_CREATE: 'ORDER_CREATE',
  },
  getRequestMetadata: jest.fn(() => ({ ipAddress: '127.0.0.1' })),
}));

const { createOrder } = await import('../controller/Order.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('order controller - createOrder', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates an order with items', async () => {
    const req = {
      body: {
        user_id: '10',
        total_amount: 100,
        status: 'PENDING',
        delivery_address: 'Kathmandu',
        order_items: [
          { product_id: 1, quantity: 2, unit_price: 50 },
        ],
      },
      userId: 10,
    };
    const res = makeRes();

    mockPrisma.product.findUnique.mockResolvedValue({
      product_id: 1,
      name: 'Tomato',
      price: 50,
      quantity: 5,
      status: 'AVAILABLE',
      farmer_id: 3,
      vendor_id: null,
    });

    mockPrisma.order.create.mockResolvedValue({
      order_id: 1,
      user_id: 10,
      total_amount: 100,
      status: 'PENDING',
      delivery_address: 'Kathmandu',
      order_items: [
        {
          product_id: 1,
          quantity: 2,
          unit_price: 50,
          line_total: 100,
          farmer_id: 3,
          vendor_id: null,
          product: {
            product_id: 1,
            name: 'Tomato',
            price: 50,
            quantity: 5,
            status: 'AVAILABLE',
            farmer_id: 3,
            vendor_id: null,
            farmer: null,
            vendor: null,
          },
          farmer: null,
          vendor: null,
        },
      ],
      user: {
        email: 'buyer@example.com',
        buyer: { first_name: 'Buyer', last_name: 'User' },
      },
      payment: null,
    });

    await createOrder(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        order_id: 1,
        order_items: expect.any(Array),
      })
    );
  });

  it('rejects missing order items', async () => {
    const req = {
      body: {
        user_id: '10',
        total_amount: 100,
        order_items: [],
      },
      userId: 10,
    };
    const res = makeRes();

    await createOrder(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'order_items must be a non-empty array',
      })
    );
  });
});

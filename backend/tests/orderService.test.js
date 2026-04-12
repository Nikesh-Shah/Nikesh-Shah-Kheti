import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  cart: { findUnique: jest.fn() },
  order: { create: jest.fn(), update: jest.fn(), findUnique: jest.fn() },
  cartItem: { deleteMany: jest.fn() },
  orderItem: { findMany: jest.fn() },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));

let createOrderFromCart;

beforeAll(async () => {
  const mod = await import('../services/orderService.js');
  createOrderFromCart = mod.createOrderFromCart;
});

beforeEach(() => {
  Object.values(mockPrisma).forEach((group) => Object.values(group).forEach((fn) => fn.mockReset()));
});

describe('orderService', () => {
  test('createOrderFromCart throws when cart is empty', async () => {
    mockPrisma.cart.findUnique.mockResolvedValueOnce({ cart_items: [] });

    await expect(createOrderFromCart(1, 'Kathmandu')).rejects.toThrow('Cart is empty');
  });

  test('createOrderFromCart creates order and clears cart', async () => {
    mockPrisma.cart.findUnique.mockResolvedValueOnce({
      cart_id: 10,
      cart_items: [
        {
          product_id: 2,
          quantity: 3,
          product: { price: 100, farmer_id: 7, vendor_id: null },
        },
      ],
    });
    mockPrisma.order.create.mockResolvedValueOnce({ order_id: 50 });
    mockPrisma.cartItem.deleteMany.mockResolvedValueOnce({ count: 1 });

    const result = await createOrderFromCart(1, 'Lalitpur');

    expect(mockPrisma.order.create).toHaveBeenCalled();
    expect(mockPrisma.cartItem.deleteMany).toHaveBeenCalledWith({ where: { cart_id: 10 } });
    expect(result.order_id).toBe(50);
  });
});

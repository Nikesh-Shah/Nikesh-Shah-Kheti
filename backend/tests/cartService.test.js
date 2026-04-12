import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  cart: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  cartItem: {
    findFirst: jest.fn(),
    update: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));

let addItemToCart;
let calculateCartTotal;

beforeAll(async () => {
  const mod = await import('../services/cartService.js');
  addItemToCart = mod.addItemToCart;
  calculateCartTotal = mod.calculateCartTotal;
});

beforeEach(() => {
  Object.values(mockPrisma.cart).forEach((fn) => fn.mockReset());
  Object.values(mockPrisma.cartItem).forEach((fn) => fn.mockReset());
});

describe('cartService', () => {
  test('addItemToCart updates quantity when item already exists', async () => {
    mockPrisma.cartItem.findFirst.mockResolvedValueOnce({ cart_item_id: 4, quantity: 2 });
    mockPrisma.cartItem.update.mockResolvedValueOnce({ cart_item_id: 4, quantity: 5 });

    const result = await addItemToCart(1, 9, 3);

    expect(mockPrisma.cartItem.update).toHaveBeenCalledWith({
      where: { cart_item_id: 4 },
      data: { quantity: 5 },
    });
    expect(result.quantity).toBe(5);
  });

  test('calculateCartTotal sums each line correctly', async () => {
    mockPrisma.cart.findUnique.mockResolvedValueOnce({
      cart_items: [
        { quantity: 2, product: { price: 100 } },
        { quantity: 3, product: { price: 50 } },
      ],
    });

    const total = await calculateCartTotal(1);
    expect(total).toBe(350);
  });
});

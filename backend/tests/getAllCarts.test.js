import { jest } from '@jest/globals';

const mockPrisma = {
  cart: {
    findMany: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../services/cartService.js', () => ({
  addItemToCart: jest.fn(),
  removeItemFromCart: jest.fn(),
  clearCart: jest.fn(),
}));

const { getAllCarts } = await import('../controller/Cart.js');
const { MSG_FAILED_TO_FETCH_CARTS } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('cart controller - getAllCarts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns carts', async () => {
    const req = {};
    const res = makeRes();

    mockPrisma.cart.findMany.mockResolvedValue([
      { cart_id: 1, user_id: 1, cart_items: [] },
      { cart_id: 2, user_id: 2, cart_items: [] },
    ]);

    await getAllCarts(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ cart_id: 1 }),
        expect.objectContaining({ cart_id: 2 }),
      ])
    );
  });

  it('handles fetch errors', async () => {
    const req = {};
    const res = makeRes();

    mockPrisma.cart.findMany.mockRejectedValue(new Error('db error'));

    await getAllCarts(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_FETCH_CARTS,
      })
    );
  });
});

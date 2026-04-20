import { jest } from '@jest/globals';

const mockPrisma = {
  cart: {
    create: jest.fn(),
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

const { createCart } = await import('../controller/Cart.js');
const { MSG_FAILED_TO_CREATE_CART } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('cart controller - createCart', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a cart', async () => {
    const req = { body: { user_id: 1 } };
    const res = makeRes();

    mockPrisma.cart.create.mockResolvedValue({
      cart_id: 10,
      user_id: 1,
      cart_items: [],
    });

    await createCart(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        cart_id: 10,
        user_id: 1,
        cart_items: [],
      })
    );
  });

  it('handles create errors', async () => {
    const req = { body: { user_id: 1 } };
    const res = makeRes();

    mockPrisma.cart.create.mockRejectedValue(new Error('db error'));

    await createCart(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_CREATE_CART,
      })
    );
  });
});

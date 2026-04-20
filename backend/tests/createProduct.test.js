import { jest } from '@jest/globals';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
  },
  category: {
    findUnique: jest.fn(),
  },
  product: {
    create: jest.fn(),
  },
  $queryRaw: jest.fn(),
  $executeRaw: jest.fn(),
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../config/cloudinary.js', () => ({
  default: {
    uploader: {
      upload: jest.fn(),
    },
  },
}));

jest.unstable_mockModule('../services/loggingService.js', () => ({
  logCRUD: jest.fn(),
  LogActions: {
    PRODUCT_CREATE: 'PRODUCT_CREATE',
  },
}));

const { createProduct } = await import('../controller/Product.js');
const { MSG_FAILED_TO_CREATE_PRODUCT } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('product controller - createProduct', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a product for a farmer', async () => {
    const req = {
      body: {
        category_id: 2,
        name: 'Tomato',
        quantity: 10,
        unit: 'kg',
        price: 100,
      },
      userId: 5,
      user: { role: 'FARMER' },
      files: [],
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValue({
      user_id: 5,
      farmer: { farmer_id: 7 },
      vendor: null,
    });
    mockPrisma.category.findUnique.mockResolvedValue({
      category_id: 2,
      audience: 'FARMER',
    });
    mockPrisma.product.create.mockResolvedValue({
      product_id: 1,
      name: 'Tomato',
      farmer_id: 7,
      vendor_id: null,
      image_url: null,
      category: { category_id: 2 },
      farmer: null,
      vendor: null,
    });
    mockPrisma.$queryRaw.mockResolvedValue([{ image_urls: [] }]);

    await createProduct(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        product_id: 1,
        name: 'Tomato',
      })
    );
  });

  it('rejects missing required fields', async () => {
    const req = {
      body: {
        name: 'Tomato',
        quantity: 10,
      },
      userId: 5,
      user: { role: 'FARMER' },
    };
    const res = makeRes();

    await createProduct(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Missing required fields',
      })
    );
  });

  it('handles create errors', async () => {
    const req = {
      body: {
        category_id: 2,
        name: 'Tomato',
        quantity: 10,
        unit: 'kg',
        price: 100,
      },
      userId: 5,
      user: { role: 'FARMER' },
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValue({
      user_id: 5,
      farmer: { farmer_id: 7 },
      vendor: null,
    });
    mockPrisma.category.findUnique.mockResolvedValue({
      category_id: 2,
      audience: 'FARMER',
    });
    mockPrisma.product.create.mockRejectedValue(new Error('db error'));

    await createProduct(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_CREATE_PRODUCT,
      })
    );
  });
});

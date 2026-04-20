import { jest } from '@jest/globals';

const mockPrisma = {
  category: {
    create: jest.fn(),
  },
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
    CATEGORY_CREATE: 'CATEGORY_CREATE',
  },
  getRequestMetadata: jest.fn(() => ({
    ipAddress: '127.0.0.1',
  })),
}));

const { createCategory } = await import('../controller/Category.js');
const { MSG_FAILED_TO_CREATE_CATEGORY } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('category controller - createCategory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a category without image', async () => {
    const req = {
      body: { name: 'Vegetables', description: 'Fresh', audience: 'BOTH' },
      userId: 1,
    };
    const res = makeRes();

    mockPrisma.category.create.mockResolvedValue({
      category_id: 1,
      name: 'Vegetables',
      description: 'Fresh',
      audience: 'BOTH',
      image_url: null,
    });

    await createCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Vegetables',
        audience: 'BOTH',
      })
    );
  });

  it('handles create errors', async () => {
    const req = {
      body: { name: 'Vegetables', description: 'Fresh', audience: 'BOTH' },
      userId: 1,
    };
    const res = makeRes();

    mockPrisma.category.create.mockRejectedValue(new Error('db error'));

    await createCategory(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_CREATE_CATEGORY,
      })
    );
  });
});

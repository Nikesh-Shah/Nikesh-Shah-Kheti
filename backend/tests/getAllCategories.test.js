import { jest } from '@jest/globals';

const mockPrisma = {
  category: {
    findMany: jest.fn(),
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

const { getAllCategories } = await import('../controller/Category.js');
const { MSG_FAILED_TO_FETCH_CATEGORIES } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('category controller - getAllCategories', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns categories', async () => {
    const req = { query: {} };
    const res = makeRes();

    mockPrisma.category.findMany.mockResolvedValue([
      { category_id: 1, name: 'Vegetables' },
      { category_id: 2, name: 'Fruits' },
    ]);

    await getAllCategories(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ category_id: 1 }),
        expect.objectContaining({ category_id: 2 }),
      ])
    );
  });

  it('handles fetch errors', async () => {
    const req = { query: {} };
    const res = makeRes();

    mockPrisma.category.findMany.mockRejectedValue(new Error('db error'));

    await getAllCategories(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_FAILED_TO_FETCH_CATEGORIES,
      })
    );
  });
});

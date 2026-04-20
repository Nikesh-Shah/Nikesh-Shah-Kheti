import { jest } from '@jest/globals';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  buyer: {
    create: jest.fn(),
  },
  farmer: {
    create: jest.fn(),
  },
  vendor: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('bcrypt', () => ({
  default: {
    hash: jest.fn(),
    compare: jest.fn(),
  },
}));

jest.unstable_mockModule('jsonwebtoken', () => ({
  default: {
    sign: jest.fn(),
  },
}));

jest.unstable_mockModule('../services/loggingService.js', () => ({
  logAuth: jest.fn(),
  LogActions: {
    USER_REGISTER: 'USER_REGISTER',
  },
  getRequestMetadata: jest.fn(() => ({
    ipAddress: '127.0.0.1',
    userAgent: 'jest',
  })),
}));

jest.unstable_mockModule('../services/notificationService.js', () => ({
  notifyAdminsVendorRegistered: jest.fn(),
}));

jest.unstable_mockModule('passport', () => ({
  default: {
    use: jest.fn(),
    authenticate: jest.fn(() => (req, res, next) => {
      if (next) next();
    }),
  },
}));

jest.unstable_mockModule('passport-google-oauth20', () => ({
  Strategy: class GoogleStrategyMock {
    constructor(options, verify) {
      this.options = options;
      this.verify = verify;
    }
  },
}));

jest.unstable_mockModule('../generated/prisma/index.js', () => ({
  Prisma: {
    UserRole: {
      BUYER: 'BUYER',
      FARMER: 'FARMER',
      VENDOR: 'VENDOR',
    },
  },
  UserRole: {
    BUYER: 'BUYER',
    FARMER: 'FARMER',
    VENDOR: 'VENDOR',
  },
}));

const { register } = await import('../controller/auth.js');
const bcrypt = (await import('bcrypt')).default;
const jwt = (await import('jsonwebtoken')).default;
const { MSG_EMAIL_EXISTS } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
  cookie: jest.fn().mockReturnThis(),
});

describe('auth controller - register', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('registers a buyer successfully', async () => {
    const req = {
      body: {
        email: 'buyer@example.com',
        password: 'secret123',
        role: 'BUYER',
        first_name: 'Buyer',
        last_name: 'User',
        phone: '9812345678',
      },
    };
    const res = makeRes();

    mockPrisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        user_id: 1,
        email: 'buyer@example.com',
        role: 'BUYER',
        buyer: { first_name: 'Buyer', last_name: 'User' },
        farmer: null,
        vendor: null,
      });
    mockPrisma.user.create.mockResolvedValue({ user_id: 1, email: 'buyer@example.com', role: 'BUYER' });
    mockPrisma.buyer.create.mockResolvedValue({ buyer_id: 1 });
    bcrypt.hash.mockResolvedValue('hashed-password');
    jwt.sign.mockReturnValue('mock-token');

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        token: 'mock-token',
        user: expect.objectContaining({ email: 'buyer@example.com', role: 'BUYER' }),
      })
    );
  });

  it('rejects duplicate emails', async () => {
    const req = {
      body: {
        email: 'existing@example.com',
        password: 'secret123',
        role: 'BUYER',
        first_name: 'Buyer',
        last_name: 'User',
        phone: '9812345678',
      },
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValueOnce({ user_id: 2, email: 'existing@example.com' });

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_EMAIL_EXISTS,
      })
    );
  });
});

import { jest } from '@jest/globals';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('bcrypt', () => ({
  default: {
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
    USER_LOGIN: 'USER_LOGIN',
  },
  getRequestMetadata: jest.fn(() => ({
    ipAddress: '127.0.0.1',
    userAgent: 'jest',
  })),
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

const { login } = await import('../controller/auth.js');
const bcrypt = (await import('bcrypt')).default;
const jwt = (await import('jsonwebtoken')).default;
const {
  MSG_INVALID_CREDENTIALS,
  MSG_EMAIL_NOT_EXIST,
  MSG_PLEASE_LOGIN_WITH_GOOGLE,
} = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
  cookie: jest.fn().mockReturnThis(),
});

describe('auth controller - login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('logs in with valid credentials', async () => {
    const req = {
      body: { email: 'buyer@example.com', password: 'secret123' },
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValue({
      user_id: 1,
      email: 'buyer@example.com',
      role: 'BUYER',
      password_hash: 'hashed-password',
      buyer: { first_name: 'Buyer', last_name: 'User' },
      farmer: null,
      vendor: null,
    });
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue('mock-token');

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.cookie).toHaveBeenCalledWith(
      'token',
      'mock-token',
      expect.objectContaining({ httpOnly: true })
    );
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        token: 'mock-token',
        user: expect.objectContaining({ email: 'buyer@example.com' }),
      })
    );
  });

  it('rejects missing user', async () => {
    const req = {
      body: { email: 'missing@example.com', password: 'secret123' },
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValue(null);

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_EMAIL_NOT_EXIST,
      })
    );
  });

  it('rejects OAuth account password login', async () => {
    const req = {
      body: { email: 'oauth@example.com', password: 'secret123' },
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValue({
      user_id: 2,
      email: 'oauth@example.com',
      role: 'BUYER',
      password_hash: null,
      buyer: { first_name: 'OAuth', last_name: 'User' },
      farmer: null,
      vendor: null,
    });

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_PLEASE_LOGIN_WITH_GOOGLE,
      })
    );
  });

  it('rejects invalid password', async () => {
    const req = {
      body: { email: 'buyer@example.com', password: 'wrong' },
    };
    const res = makeRes();

    mockPrisma.user.findUnique.mockResolvedValue({
      user_id: 1,
      email: 'buyer@example.com',
      role: 'BUYER',
      password_hash: 'hashed-password',
      buyer: { first_name: 'Buyer', last_name: 'User' },
      farmer: null,
      vendor: null,
    });
    bcrypt.compare.mockResolvedValue(false);

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: MSG_INVALID_CREDENTIALS,
      })
    );
  });
});

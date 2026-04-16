import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import {
  MSG_EMAIL_NOT_EXIST,
  MSG_INVALID_CREDENTIALS,
  MSG_INVALID_EMAIL_FORMAT,
  MSG_PASSWORD_LENGTH,
  MSG_PLEASE_LOGIN_WITH_GOOGLE,
} from '../constants/message.constants.js';

process.env.JWT_SECRET = 'test-secret';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  buyer: { create: jest.fn(), update: jest.fn() },
  farmer: { create: jest.fn(), update: jest.fn() },
  vendor: { create: jest.fn(), update: jest.fn() },
  passwordReset: {
    deleteMany: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

const mockBcrypt = {
  hash: jest.fn(),
  compare: jest.fn(),
};

const mockSign = jest.fn();
const mockPassportUse = jest.fn();
const mockPassportAuthenticate = jest.fn(() => (req, res) => res);
const mockSendPasswordResetEmail = jest.fn();
const mockSendPasswordResetConfirmation = jest.fn();
const mockLogAuth = jest.fn();
const mockGetRequestMetadata = jest.fn(() => ({ ipAddress: '127.0.0.1', userAgent: 'jest' }));
const mockNotifyAdminsVendorRegistered = jest.fn();

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));
jest.unstable_mockModule('bcrypt', () => ({ default: mockBcrypt }));
jest.unstable_mockModule('jsonwebtoken', () => ({ default: { sign: mockSign } }));
jest.unstable_mockModule('passport', () => ({
  default: {
    use: mockPassportUse,
    authenticate: mockPassportAuthenticate,
  },
}));
jest.unstable_mockModule('passport-google-oauth20', () => ({ Strategy: class MockStrategy {} }));
jest.unstable_mockModule('../services/userService.js', () => ({
  findOAuthByProviderAndProviderUserId: jest.fn(),
  createOAuth: jest.fn(),
}));
jest.unstable_mockModule('../services/emailService.js', () => ({
  sendPasswordResetEmail: mockSendPasswordResetEmail,
  sendPasswordResetConfirmation: mockSendPasswordResetConfirmation,
}));
jest.unstable_mockModule('../services/loggingService.js', () => ({
  logAuth: mockLogAuth,
  LogActions: {
    USER_LOGIN: 'USER_LOGIN',
    USER_REGISTER: 'USER_REGISTER',
    USER_LOGOUT: 'USER_LOGOUT',
    PROFILE_UPDATE: 'PROFILE_UPDATE',
  },
  getRequestMetadata: mockGetRequestMetadata,
}));
jest.unstable_mockModule('../services/notificationService.js', () => ({
  notifyAdminsVendorRegistered: mockNotifyAdminsVendorRegistered,
}));
jest.unstable_mockModule('../config/cloudinary.js', () => ({
  default: { uploader: { upload: jest.fn() } },
}));
jest.unstable_mockModule('../generated/prisma/index.js', () => ({
  Prisma: { UserRole: { BUYER: 'BUYER', FARMER: 'FARMER', VENDOR: 'VENDOR', ADMIN: 'ADMIN' } },
}));

let register;
let login;
let forgotPassword;
let verifyOTP;
let resetPassword;
let changePassword;
let logout;

const createRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.cookie = jest.fn().mockReturnValue(res);
  return res;
};

beforeAll(async () => {
  const mod = await import('../controller/auth.js');
  register = mod.register;
  login = mod.login;
  forgotPassword = mod.forgotPassword;
  verifyOTP = mod.verifyOTP;
  resetPassword = mod.resetPassword;
  changePassword = mod.changePassword;
  logout = mod.logout;
});

beforeEach(() => {
  Object.values(mockPrisma).forEach((group) => Object.values(group).forEach((fn) => fn.mockReset()));
  Object.values(mockBcrypt).forEach((fn) => fn.mockReset());
  mockSign.mockReset();
  mockSendPasswordResetEmail.mockReset();
  mockSendPasswordResetConfirmation.mockReset();
  mockLogAuth.mockReset();
  mockGetRequestMetadata.mockClear();
  mockNotifyAdminsVendorRegistered.mockReset();
});

describe('auth controller', () => {
  test('register returns 400 for invalid email', async () => {
    const req = { body: { email: 'bad', password: '123456', role: 'BUYER', first_name: 'A', last_name: 'B', phone: '9812345678' } };
    const res = createRes();

    await register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: MSG_INVALID_EMAIL_FORMAT });
  });

  test('login returns 400 when email not found', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const req = { body: { email: 'x@test.com', password: '123456' } };
    const res = createRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: MSG_EMAIL_NOT_EXIST });
  });

  test('login blocks oauth-only account', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ user_id: 1, password_hash: null, role: 'BUYER', buyer: {}, farmer: null, vendor: null });
    const req = { body: { email: 'x@test.com', password: '123456' } };
    const res = createRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: MSG_PLEASE_LOGIN_WITH_GOOGLE });
  });

  test('login returns invalid credentials on bad password', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      user_id: 2,
      password_hash: 'hashed',
      role: 'BUYER',
      buyer: { first_name: 'A', last_name: 'B' },
      farmer: null,
      vendor: null,
      email: 'a@b.com',
    });
    mockBcrypt.compare.mockResolvedValueOnce(false);

    const req = { body: { email: 'a@b.com', password: 'wrong' } };
    const res = createRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: MSG_INVALID_CREDENTIALS });
  });

  test('login success sets cookie and returns token', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      user_id: 3,
      password_hash: 'hashed',
      role: 'BUYER',
      email: 'ok@test.com',
      buyer: { first_name: 'First', last_name: 'Last' },
      farmer: null,
      vendor: null,
    });
    mockBcrypt.compare.mockResolvedValueOnce(true);
    mockSign.mockReturnValueOnce('jwt-token');

    const req = { body: { email: 'ok@test.com', password: '123456' } };
    const res = createRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.cookie).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: 'jwt-token' }));
  });

  test('forgotPassword rejects invalid email format', async () => {
    const req = { body: { email: 'bad-email' } };
    const res = createRes();

    await forgotPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: MSG_INVALID_EMAIL_FORMAT });
  });

  test('verifyOTP rejects incorrect otp length', async () => {
    const req = { body: { email: 'user@test.com', otp: '123' } };
    const res = createRes();

    await verifyOTP(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'OTP must be 6 digits' });
  });

  test('resetPassword validates minimum password length', async () => {
    const req = { body: { email: 'user@test.com', otp: '123456', newPassword: '123' } };
    const res = createRes();

    await resetPassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: MSG_PASSWORD_LENGTH });
  });

  test('changePassword blocks oauth accounts', async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({ user_id: 22, password_hash: null });

    const req = { userId: 22, body: { currentPassword: '123456', newPassword: 'abcdef' } };
    const res = createRes();

    await changePassword(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Cannot change password for OAuth accounts' });
  });

  test('logout returns success response', async () => {
    const req = {
      user: { userId: 1 },
      ip: '::1',
      connection: { remoteAddress: '::1' },
      get: jest.fn(() => 'jest-agent'),
    };
    const res = createRes();

    await logout(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Logged out successfully' });
  });
});

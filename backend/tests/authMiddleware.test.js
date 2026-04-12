import { beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockVerify = jest.fn();

jest.unstable_mockModule('jsonwebtoken', () => ({
  default: {
    verify: mockVerify,
  },
}));

let authenticate;
let authorize;

const createRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

beforeEach(async () => {
  mockVerify.mockReset();
  if (!authenticate || !authorize) {
    const mod = await import('../middleware/authMiddleware.js');
    authenticate = mod.authenticate;
    authorize = mod.authorize;
  }
});

describe('authMiddleware', () => {
  test('authenticate returns 401 for missing bearer token', () => {
    const req = { headers: {} };
    const res = createRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('authenticate attaches user and calls next for valid token', () => {
    mockVerify.mockReturnValueOnce({ userId: 10, role: 'BUYER' });
    const req = { headers: { authorization: 'Bearer token123' } };
    const res = createRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(req.user).toEqual({ userId: 10, role: 'BUYER' });
    expect(req.userId).toBe(10);
    expect(next).toHaveBeenCalled();
  });

  test('authorize blocks user when role not in allowed list', () => {
    const req = { user: { role: 'BUYER' } };
    const res = createRes();
    const next = jest.fn();

    authorize(['ADMIN'])(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});

import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  oAuth: {
    findFirst: jest.fn(),
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));

let findOAuthByProviderAndProviderUserId;
let createOAuth;

beforeAll(async () => {
  const mod = await import('../services/userService.js');
  findOAuthByProviderAndProviderUserId = mod.findOAuthByProviderAndProviderUserId;
  createOAuth = mod.createOAuth;
});

beforeEach(() => {
  Object.values(mockPrisma.oAuth).forEach((fn) => fn.mockReset());
});

describe('userService', () => {
  test('findOAuthByProviderAndProviderUserId queries with provider values', async () => {
    mockPrisma.oAuth.findFirst.mockResolvedValueOnce({ oauth_id: 1 });

    const result = await findOAuthByProviderAndProviderUserId('google', 'abc123');

    expect(mockPrisma.oAuth.findFirst).toHaveBeenCalledWith({
      where: {
        provides: 'google',
        provider_user_id: 'abc123',
      },
    });
    expect(result.oauth_id).toBe(1);
  });

  test('createOAuth writes provider relation', async () => {
    mockPrisma.oAuth.create.mockResolvedValueOnce({ oauth_id: 2, user_id: 9 });

    const result = await createOAuth('google', 'provider-22', 9);

    expect(mockPrisma.oAuth.create).toHaveBeenCalledWith({
      data: {
        provides: 'google',
        provider_user_id: 'provider-22',
        user_id: 9,
      },
    });
    expect(result.user_id).toBe(9);
  });
});

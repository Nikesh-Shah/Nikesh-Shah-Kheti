import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockCreate = jest.fn();

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: {
    activityLog: {
      create: mockCreate,
    },
  },
}));

let createLog;
let getRequestMetadata;
let LogActions;

beforeAll(async () => {
  const mod = await import('../services/loggingService.js');
  createLog = mod.createLog;
  getRequestMetadata = mod.getRequestMetadata;
  LogActions = mod.LogActions;
});

beforeEach(() => {
  mockCreate.mockReset();
});

describe('loggingService unit tests', () => {
  test('createLog stringifies object details and maps fields for prisma', async () => {
    mockCreate.mockResolvedValueOnce({ id: 1, action: LogActions.USER_LOGIN });

    const result = await createLog({
      userId: 5,
      action: LogActions.USER_LOGIN,
      entityType: 'User',
      entityId: 5,
      details: { source: 'unit-test' },
      ipAddress: '127.0.0.1',
      userAgent: 'jest',
    });

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        user_id: 5,
        action: LogActions.USER_LOGIN,
        entity_type: 'User',
        entity_id: 5,
        details: JSON.stringify({ source: 'unit-test' }),
        ip_address: '127.0.0.1',
        user_agent: 'jest',
      },
    });
    expect(result).toEqual({ id: 1, action: LogActions.USER_LOGIN });
  });

  test('createLog returns null on prisma errors', async () => {
    mockCreate.mockRejectedValueOnce(new Error('db failed'));

    const result = await createLog({ action: LogActions.USER_LOGOUT });

    expect(result).toBeNull();
  });

  test('getRequestMetadata normalizes localhost IPv6 and forwarded ipv4', () => {
    const req1 = {
      ip: '::1',
      connection: { remoteAddress: null },
      get: () => 'agent-1',
    };

    const req2 = {
      ip: '::ffff:192.168.1.15',
      connection: { remoteAddress: null },
      get: () => 'agent-2',
    };

    expect(getRequestMetadata(req1)).toEqual({
      ipAddress: '127.0.0.1',
      userAgent: 'agent-1',
    });

    expect(getRequestMetadata(req2)).toEqual({
      ipAddress: '192.168.1.15',
      userAgent: 'agent-2',
    });
  });
});

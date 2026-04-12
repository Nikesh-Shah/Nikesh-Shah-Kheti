import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockPrisma = {
  notification: { create: jest.fn() },
  farmer: { findUnique: jest.fn() },
  vendor: { findUnique: jest.fn() },
  user: { findMany: jest.fn() },
};

const mockEmitNotificationToUser = jest.fn();

jest.unstable_mockModule('../config/prismaClient.js', () => ({ default: mockPrisma }));
jest.unstable_mockModule('../config/socket.js', () => ({ emitNotificationToUser: mockEmitNotificationToUser }));

let createNotification;
let notifyAdminsVendorRegistered;

beforeAll(async () => {
  const mod = await import('../services/notificationService.js');
  createNotification = mod.createNotification;
  notifyAdminsVendorRegistered = mod.notifyAdminsVendorRegistered;
});

beforeEach(() => {
  Object.values(mockPrisma).forEach((group) => Object.values(group).forEach((fn) => fn.mockReset()));
  mockEmitNotificationToUser.mockReset();
});

describe('notificationService', () => {
  test('createNotification stores uppercased type and emits socket event', async () => {
    mockPrisma.notification.create.mockResolvedValueOnce({ notification_id: 1, title: 't' });

    const result = await createNotification(5, 'order', 'Title', 'Message', { a: 1 });

    expect(mockPrisma.notification.create).toHaveBeenCalledWith({
      data: {
        user_id: 5,
        type: 'ORDER',
        title: 'Title',
        message: 'Message',
        data: { a: 1 },
        is_read: false,
      },
    });
    expect(mockEmitNotificationToUser).toHaveBeenCalledWith(5, result);
  });

  test('notifyAdminsVendorRegistered creates notifications for all admins', async () => {
    mockPrisma.user.findMany.mockResolvedValueOnce([{ user_id: 1 }, { user_id: 2 }]);
    mockPrisma.notification.create.mockResolvedValue({ notification_id: 1 });

    await notifyAdminsVendorRegistered({ user_id: 77, first_name: 'A', last_name: 'B' });

    expect(mockPrisma.notification.create).toHaveBeenCalledTimes(2);
  });
});

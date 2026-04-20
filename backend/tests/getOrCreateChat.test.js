import { jest } from '@jest/globals';

const mockPrisma = {
  chat: {
    findFirst: jest.fn(),
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../config/socket.js', () => ({
  emitMessageToChat: jest.fn(),
}));

jest.unstable_mockModule('../services/notificationService.js', () => ({
  notifyNewMessage: jest.fn(),
}));

const { getOrCreateChat } = await import('../controller/Chat.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('chat controller - getOrCreateChat', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns existing chat if found', async () => {
    const req = { body: { buyerId: '1', farmerId: '2' } };
    const res = makeRes();

    mockPrisma.chat.findFirst.mockResolvedValue({
      chat_id: 10,
      buyer_id: 1,
      farmer_id: 2,
    });

    await getOrCreateChat(req, res);

    expect(mockPrisma.chat.create).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({ chat_id: 10 }),
      })
    );
  });

  it('creates chat when none exists', async () => {
    const req = { body: { buyerId: '1', farmerId: '2' } };
    const res = makeRes();

    mockPrisma.chat.findFirst.mockResolvedValue(null);
    mockPrisma.chat.create.mockResolvedValue({
      chat_id: 11,
      buyer_id: 1,
      farmer_id: 2,
    });

    await getOrCreateChat(req, res);

    expect(mockPrisma.chat.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({ chat_id: 11 }),
      })
    );
  });

  it('handles errors', async () => {
    const req = { body: { buyerId: '1', farmerId: '2' } };
    const res = makeRes();

    mockPrisma.chat.findFirst.mockRejectedValue(new Error('db error'));

    await getOrCreateChat(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Failed to get/create chat',
      })
    );
  });
});

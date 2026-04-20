import { jest } from '@jest/globals';

const mockPrisma = {
  message: {
    findMany: jest.fn(),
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

const { getChatMessages } = await import('../controller/Chat.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('chat controller - getChatMessages', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns messages in ascending order', async () => {
    const req = {
      params: { chatId: '5' },
      query: { limit: '2' },
    };
    const res = makeRes();

    mockPrisma.message.findMany.mockResolvedValue([
      { message_id: 2, text: 'latest' },
      { message_id: 1, text: 'earlier' },
    ]);

    await getChatMessages(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: [
          expect.objectContaining({ message_id: 1 }),
          expect.objectContaining({ message_id: 2 }),
        ],
      })
    );
  });

  it('handles fetch errors', async () => {
    const req = {
      params: { chatId: '5' },
      query: {},
    };
    const res = makeRes();

    mockPrisma.message.findMany.mockRejectedValue(new Error('db error'));

    await getChatMessages(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Failed to get chat messages',
      })
    );
  });
});

import prisma from '../config/prismaClient.js';
import { emitMessageToChat } from '../config/socket.js';
import { notifyNewMessage } from '../services/notificationService.js';

// Get or create chat between buyer and farmer
export const getOrCreateChat = async (req, res) => {
  try {
    const { buyerId, farmerId } = req.body;

    // Check if chat already exists
    let chat = await prisma.chat.findFirst({
      where: {
        buyer_id: parseInt(buyerId),
        farmer_id: parseInt(farmerId),
      },
      include: {
        buyer: {
          select: {
            user_id: true,
            email: true,
            farmer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
            buyer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
          },
        },
        farmer: {
          select: {
            farmer_id: true,
            first_name: true,
            last_name: true,
            user: {
              select: {
                email: true,
              },
            },
          },
        },
      },
    });

    // Create new chat if doesn't exist
    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          buyer_id: parseInt(buyerId),
          farmer_id: parseInt(farmerId),
        },
        include: {
          buyer: {
            select: {
              user_id: true,
              email: true,
              buyer: {
                select: {
                  first_name: true,
                  last_name: true,
                },
              },
            },
          },
          farmer: {
            select: {
              farmer_id: true,
              first_name: true,
              last_name: true,
              user: {
                select: {
                  email: true,
                },
              },
            },
          },
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Chat retrieved successfully',
      data: chat,
    });
  } catch (error) {
    console.error('Error getting/creating chat:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get/create chat',
      error: error.message,
    });
  }
};

// Get chat messages
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { limit = 50, before } = req.query;

    const whereClause = {
      chat_id: parseInt(chatId),
    };

    if (before) {
      whereClause.message_id = {
        lt: parseInt(before),
      };
    }

    const messages = await prisma.message.findMany({
      where: whereClause,
      orderBy: {
        timestamp: 'desc',
      },
      take: parseInt(limit),
      include: {
        sender: {
          select: {
            user_id: true,
            email: true,
            role: true,
            farmer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
            buyer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Messages retrieved successfully',
      data: messages.reverse(),
    });
  } catch (error) {
    console.error('Error getting chat messages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chat messages',
      error: error.message,
    });
  }
};

// Send message (encrypted on client side)
export const sendMessage = async (req, res) => {
  try {
    const { chatId, senderId, text, encryptedText } = req.body;

    // Create message in database (store encrypted text)
    const message = await prisma.message.create({
      data: {
        chat_id: parseInt(chatId),
        sender_id: parseInt(senderId),
        text: encryptedText || text, // Use encrypted text if provided
        status: 'sent',
      },
      include: {
        sender: {
          select: {
            user_id: true,
            email: true,
            role: true,
            farmer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
            buyer: {
              select: {
                first_name: true,
                last_name: true,
              },
            },
          },
        },
      },
    });

    // Update chat's last_message_at
    await prisma.chat.update({
      where: { chat_id: parseInt(chatId) },
      data: { last_message_at: new Date() },
    });

    // Get chat to find recipient
    const chat = await prisma.chat.findUnique({
      where: { chat_id: parseInt(chatId) },
    });

    const recipientId = chat.buyer_id === parseInt(senderId) 
      ? chat.farmer_id 
      : chat.buyer_id;

    const senderName = message.sender.farmer 
      ? `${message.sender.farmer.first_name} ${message.sender.farmer.last_name}`
      : `${message.sender.buyer.first_name} ${message.sender.buyer.last_name}`;

    // Send real-time notification
    await notifyNewMessage(recipientId, parseInt(senderId), senderName, parseInt(chatId));

    // Emit message to chat room via socket
    emitMessageToChat(chatId, {
      ...message,
      encryptedText, // Send encrypted text to clients
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message,
    });
  }
};

// Get user's chats
export const getUserChats = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) },
      select: { role: true },
    });

    let chats;
    if (user.role === 'BUYER') {
      chats = await prisma.chat.findMany({
        where: { buyer_id: parseInt(userId) },
        include: {
          farmer: {
            select: {
              farmer_id: true,
              first_name: true,
              last_name: true,
            },
          },
          messages: {
            orderBy: { timestamp: 'desc' },
            take: 1,
          },
        },
        orderBy: {
          last_message_at: 'desc',
        },
      });
    } else if (user.role === 'FARMER') {
      const farmer = await prisma.farmer.findUnique({
        where: { user_id: parseInt(userId) },
      });

      chats = await prisma.chat.findMany({
        where: { farmer_id: farmer.farmer_id },
        include: {
          buyer: {
            select: {
              user_id: true,
              buyer: {
                select: {
                  first_name: true,
                  last_name: true,
                },
              },
            },
          },
          messages: {
            orderBy: { timestamp: 'desc' },
            take: 1,
          },
        },
        orderBy: {
          last_message_at: 'desc',
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Chats retrieved successfully',
      data: chats,
    });
  } catch (error) {
    console.error('Error getting user chats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chats',
      error: error.message,
    });
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId, userId } = req.body;

    await prisma.message.updateMany({
      where: {
        chat_id: parseInt(chatId),
        sender_id: { not: parseInt(userId) },
        status: 'sent',
      },
      data: {
        status: 'read',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark messages as read',
      error: error.message,
    });
  }
};

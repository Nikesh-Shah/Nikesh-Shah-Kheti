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
      include: {
        farmer: {
          select: { user_id: true }
        }
      }
    });

    // Get recipient's user_id (buyer_id is already user_id, but farmer_id needs to be converted)
    const recipientUserId = chat.buyer_id === parseInt(senderId) 
      ? chat.farmer.user_id  // Get user_id from farmer
      : chat.buyer_id;        // buyer_id is already user_id

    const senderName = message.sender.farmer 
      ? `${message.sender.farmer.first_name} ${message.sender.farmer.last_name}`
      : `${message.sender.buyer.first_name} ${message.sender.buyer.last_name}`;

    // Send real-time notification
    await notifyNewMessage(recipientUserId, parseInt(senderId), senderName, parseInt(chatId));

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
        where: { 
          buyer_id: parseInt(userId),
          deleted_by_buyer: false // Filter out chats deleted by buyer
        },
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
        where: { 
          farmer_id: farmer.farmer_id,
          deleted_by_farmer: false // Filter out chats deleted by farmer
        },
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

// Delete chat
export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { userId } = req.body;

    // Verify the user is part of this chat
    const chat = await prisma.chat.findUnique({
      where: { chat_id: parseInt(chatId) },
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Check if user is either the buyer or farmer in this chat
    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) },
      include: { farmer: true },
    });

    const isBuyer = chat.buyer_id === parseInt(userId);
    const isFarmer = user.farmer && chat.farmer_id === user.farmer.farmer_id;

    if (!isBuyer && !isFarmer) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this chat',
      });
    }

    // Soft delete: Mark as deleted for this user
    const updateData = isBuyer 
      ? { deleted_by_buyer: true } 
      : { deleted_by_farmer: true };

    const updatedChat = await prisma.chat.update({
      where: { chat_id: parseInt(chatId) },
      data: updateData,
    });

    // If both users have deleted it, permanently delete
    if (updatedChat.deleted_by_buyer && updatedChat.deleted_by_farmer) {
      await prisma.message.deleteMany({
        where: { chat_id: parseInt(chatId) },
      });
      await prisma.chat.delete({
        where: { chat_id: parseInt(chatId) },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting chat:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete chat',
      error: error.message,
    });
  }
};

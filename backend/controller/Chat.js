import prisma from '../config/prismaClient.js';
import { emitMessageToChat } from '../config/socket.js';
import { notifyNewMessage } from '../services/notificationService.js';

export const getOrCreateChat = async (req, res) => {
  try {
    const { buyerId, farmerId } = req.body;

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

export const sendMessage = async (req, res) => {
  try {
    const { chatId, senderId, text, encryptedText } = req.body;

    const message = await prisma.message.create({
      data: {
        chat_id: parseInt(chatId),
        sender_id: parseInt(senderId),
        text: encryptedText || text, 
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

    const chat = await prisma.chat.findUnique({
      where: { chat_id: parseInt(chatId) },
      include: {
        farmer: {
          select: { user_id: true }
        }
      }
    });

    const updateData = { last_message_at: new Date() };
    if (chat.buyer_id === parseInt(senderId) && chat.deleted_by_farmer) {
      updateData.deleted_by_farmer = false; 
    } else if (chat.farmer.user_id === parseInt(senderId) && chat.deleted_by_buyer) {
      updateData.deleted_by_buyer = false; 
    }

    await prisma.chat.update({
      where: { chat_id: parseInt(chatId) },
      data: updateData,
    });

    const recipientUserId = chat.buyer_id === parseInt(senderId) 
      ? chat.farmer.user_id  
      : chat.buyer_id;       

    const senderName = message.sender.farmer 
      ? `${message.sender.farmer.first_name} ${message.sender.farmer.last_name}`
      : `${message.sender.buyer.first_name} ${message.sender.buyer.last_name}`;

    await notifyNewMessage(recipientUserId, parseInt(senderId), senderName, parseInt(chatId));

    emitMessageToChat(chatId, {
      ...message,
      encryptedText, 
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
          deleted_by_buyer: false 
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
          deleted_by_farmer: false 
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

export const getUnreadMessageCount = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) },
      select: { role: true, farmer: { select: { farmer_id: true } } },
    });

    let chatIds = [];

    if (user.role === 'BUYER') {
      const chats = await prisma.chat.findMany({
        where: { 
          buyer_id: parseInt(userId),
          deleted_by_buyer: false 
        },
        select: { chat_id: true },
      });
      chatIds = chats.map(chat => chat.chat_id);
    } else if (user.role === 'FARMER' && user.farmer) {
      const chats = await prisma.chat.findMany({
        where: { 
          farmer_id: user.farmer.farmer_id,
          deleted_by_farmer: false 
        },
        select: { chat_id: true },
      });
      chatIds = chats.map(chat => chat.chat_id);
    }

    const unreadCount = await prisma.message.count({
      where: {
        chat_id: { in: chatIds },
        sender_id: { not: parseInt(userId) },
        status: 'sent',
      },
    });

    res.status(200).json({
      success: true,
      data: { count: unreadCount },
    });
  } catch (error) {
    console.error('Error getting unread message count:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread message count',
      error: error.message,
    });
  }
};

export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { userId } = req.body;

    const chat = await prisma.chat.findUnique({
      where: { chat_id: parseInt(chatId) },
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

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

    const updateData = isBuyer 
      ? { deleted_by_buyer: true } 
      : { deleted_by_farmer: true };

    const updatedChat = await prisma.chat.update({
      where: { chat_id: parseInt(chatId) },
      data: updateData,
    });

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

import express from 'express';
import {
  getOrCreateChat,
  getChatMessages,
  sendMessage,
  getUserChats,
  markMessagesAsRead,
  deleteChat,
  getUnreadMessageCount,
} from '../controller/Chat.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticate);

// Get or create chat
router.post('/create', getOrCreateChat);

// Get user's chats
router.get('/user/:userId', getUserChats);

// Get unread message count
router.get('/unread/:userId', getUnreadMessageCount);

// Get chat messages
router.get('/:chatId/messages', getChatMessages);

// Send message
router.post('/message', sendMessage);

// Mark messages as read
router.patch('/read', markMessagesAsRead);

// Delete chat
router.delete('/:chatId', deleteChat);

export default router;

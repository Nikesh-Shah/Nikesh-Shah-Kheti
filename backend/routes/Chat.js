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

router.post('/create', getOrCreateChat);

router.get('/user/:userId', getUserChats);

router.get('/unread/:userId', getUnreadMessageCount);

router.get('/:chatId/messages', getChatMessages);

router.post('/message', sendMessage);

router.patch('/read', markMessagesAsRead);

router.delete('/:chatId', deleteChat);

export default router;

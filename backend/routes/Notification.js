import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
} from '../controller/Notification.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getUserNotifications);

router.get('/unread-count', getUnreadCount);

router.patch('/read-all', markAllAsRead);

router.patch('/:id/read', markAsRead);

router.delete('/clear-all', clearAllNotifications);

router.delete('/:id', deleteNotification);

export default router;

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

// All routes require authentication
router.use(authenticate);

// GET /api/notifications - Get all notifications for authenticated user
router.get('/', getUserNotifications);

// GET /api/notifications/unread-count - Get unread count
router.get('/unread-count', getUnreadCount);

// PATCH /api/notifications/read-all - Mark all as read
router.patch('/read-all', markAllAsRead);

// PATCH /api/notifications/:id/read - Mark single as read
router.patch('/:id/read', markAsRead);

// DELETE /api/notifications/clear-all - Clear all notifications
router.delete('/clear-all', clearAllNotifications);

// DELETE /api/notifications/:id - Delete single notification
router.delete('/:id', deleteNotification);

export default router;

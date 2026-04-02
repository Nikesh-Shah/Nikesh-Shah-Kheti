import prisma from '../config/prismaClient.js';

export const getUserNotifications = async (req, res) => {
  try {
    const userId = req.userId;

    const notifications = await prisma.notification.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 50, 
    });

    res.status(200).json({ data: notifications });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications', details: err.message });
  }
};


export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.userId;

    const count = await prisma.notification.count({
      where: { user_id: userId, is_read: false },
    });

    res.status(200).json({ data: { count } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch unread count', details: err.message });
  }
};


export const markAsRead = async (req, res) => {
  try {
    const userId = req.userId;
    const notificationId = parseInt(req.params.id);

    const notification = await prisma.notification.findUnique({
      where: { notification_id: notificationId },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (notification.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updated = await prisma.notification.update({
      where: { notification_id: notificationId },
      data: { is_read: true },
    });

    res.status(200).json({ data: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification as read', details: err.message });
  }
};


export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.userId;

    await prisma.notification.updateMany({
      where: { user_id: userId, is_read: false },
      data: { is_read: true },
    });

    res.status(200).json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark all as read', details: err.message });
  }
};


export const deleteNotification = async (req, res) => {
  try {
    const userId = req.userId;
    const notificationId = parseInt(req.params.id);

    const notification = await prisma.notification.findUnique({
      where: { notification_id: notificationId },
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (notification.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.notification.delete({
      where: { notification_id: notificationId },
    });

    res.status(200).json({ message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete notification', details: err.message });
  }
};


export const clearAllNotifications = async (req, res) => {
  try {
    const userId = req.userId;

    await prisma.notification.deleteMany({
      where: { user_id: userId },
    });

    res.status(200).json({ message: 'All notifications cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear notifications', details: err.message });
  }
};

import prisma from '../config/prismaClient.js';
import { emitNotificationToUser } from '../config/socket.js';

// Create notification
export const createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const notification = {
      id: Date.now(),
      userId,
      type, // 'order', 'message', 'payment', 'system'
      title,
      message,
      data,
      read: false,
      createdAt: new Date(),
    };

    // Emit real-time notification
    emitNotificationToUser(userId, notification);

    // You can store in database if needed (add Notification model to schema)
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Notify farmer about new order
export const notifyFarmerNewOrder = async (farmerId, order, buyerName) => {
  return createNotification(
    farmerId,
    'order',
    'New Order Received!',
    `${buyerName} placed an order for रू ${order.total_amount.toLocaleString()}`,
    {
      orderId: order.order_id,
      amount: order.total_amount,
      buyerName,
    }
  );
};

// Notify buyer about order status change
export const notifyBuyerOrderStatus = async (buyerId, order, status) => {
  const statusMessages = {
    CONFIRMED: 'Your order has been confirmed',
    SHIPPED: 'Your order has been shipped',
    DELIVERED: 'Your order has been delivered',
    CANCELLED: 'Your order has been cancelled',
  };

  return createNotification(
    buyerId,
    'order',
    'Order Status Update',
    statusMessages[status] || 'Order status updated',
    {
      orderId: order.order_id,
      status,
    }
  );
};

// Notify about new message
export const notifyNewMessage = async (recipientId, senderId, senderName, chatId) => {
  return createNotification(
    recipientId,
    'message',
    'New Message',
    `${senderName} sent you a message`,
    {
      chatId,
      senderId,
    }
  );
};

// Notify about payment
export const notifyPaymentStatus = async (userId, payment, status) => {
  const statusMessages = {
    COMPLETED: 'Payment successful',
    FAILED: 'Payment failed',
    REFUNDED: 'Payment refunded',
  };

  return createNotification(
    userId,
    'payment',
    'Payment Update',
    statusMessages[status] || 'Payment status updated',
    {
      paymentId: payment.payment_id,
      amount: payment.amount,
      status,
    }
  );
};

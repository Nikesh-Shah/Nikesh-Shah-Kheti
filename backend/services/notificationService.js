import prisma from '../config/prismaClient.js';
import { emitNotificationToUser } from '../config/socket.js';

export const createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const notification = await prisma.notification.create({
      data: {
        user_id: userId,
        type: type.toUpperCase(), 
        title,
        message,
        data,
        is_read: false,
      },
    });

    emitNotificationToUser(userId, notification);

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

export const notifyFarmerNewOrder = async (farmerId, order, buyerName) => {
  const farmer = await prisma.farmer.findUnique({
    where: { farmer_id: farmerId },
    select: { user_id: true },
  });
  if (!farmer) return;

  return createNotification(
    farmer.user_id,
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

export const notifyVendorNewOrder = async (vendorId, order, buyerName) => {
  const vendor = await prisma.vendor.findUnique({
    where: { vendor_id: vendorId },
    select: { user_id: true },
  });
  if (!vendor) return;

  return createNotification(
    vendor.user_id,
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

export const notifyAdminsVendorRegistered = async (vendorUser) => {
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN' },
    select: { user_id: true },
  });

  if (!admins.length) return;

  const vendorName = `${vendorUser?.first_name || ''} ${vendorUser?.last_name || ''}`.trim() || vendorUser?.email || 'A vendor';

  await Promise.all(
    admins.map((admin) =>
      createNotification(
        admin.user_id,
        'VENDOR_REGISTRATION',
        'New Vendor Registration',
        `${vendorName} registered as a vendor and is waiting for approval.`,
        {
          vendorUserId: vendorUser?.user_id,
          role: 'VENDOR',
        }
      )
    )
  );
};

export const notifyVendorVerified = async (vendorUser) => {
  if (!vendorUser?.user_id) return;

  return createNotification(
    vendorUser.user_id,
    'VENDOR_VERIFIED',
    'Vendor Profile Approved',
    'Your vendor profile has been approved by admin. You can now list products and access seller actions.',
    {
      vendorUserId: vendorUser.user_id,
      role: 'VENDOR',
    }
  );
};

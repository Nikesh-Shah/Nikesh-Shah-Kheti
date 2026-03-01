import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_PRODUCT,
  MSG_FAILED_TO_FETCH_PRODUCTS,
  MSG_PRODUCT_NOT_FOUND,
} from '../constants/message.constants.js';
import { notifyFarmerNewOrder, notifyBuyerOrderStatus } from '../services/notificationService.js';
import { logTransaction, LogActions, getRequestMetadata } from '../services/loggingService.js';

export const createOrder = async (req, res) => {
  try {
    const { user_id, total_amount, status, delivery_address, order_items } = req.body;
    // Use req.userId (from auth middleware) as fallback if body user_id is missing/undefined
    const resolvedUserId = parseInt(user_id) || req.userId;
    if (!resolvedUserId) {
      return res.status(400).json({ error: 'user_id is required' });
    }
    
    // Validate product availability and quantity
    for (const item of order_items) {
      const product = await prisma.product.findUnique({
        where: { product_id: item.product_id },
      });

      if (!product) {
        return res.status(404).json({ 
          error: `Product with ID ${item.product_id} not found` 
        });
      }

      if (product.status === 'SOLD_OUT') {
        return res.status(400).json({ 
          error: `Product "${product.name}" is sold out` 
        });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient quantity for product "${product.name}". Available: ${product.quantity}, Requested: ${item.quantity}` 
        });
      }
    }
    
    const order = await prisma.order.create({
      data: {
        user_id: resolvedUserId,
        total_amount,
        status,
        delivery_address,
        order_items: {
          create: order_items.map(item => ({
            product_id: item.product_id,
            farmer_id: item.farmer_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            line_total: item.line_total,
          })),
        },
      },
      include: {
        order_items: { include: { product: true, farmer: true } },
        user: {
          include: {
            buyer: true,
          },
        },
      },
    });

    // Send real-time notifications to farmers
    const farmerIds = [...new Set(order_items.map(item => item.farmer_id))];
    const buyerName = order.user.buyer 
      ? `${order.user.buyer.first_name} ${order.user.buyer.last_name}`
      : order.user.email;

    for (const farmerId of farmerIds) {
      await notifyFarmerNewOrder(farmerId, order, buyerName);
    }

    // Log order creation
    const { ipAddress } = getRequestMetadata(req);
    await logTransaction(resolvedUserId, LogActions.ORDER_CREATE, 'Order', order.order_id, 
      `Created order #${order.order_id} worth रू${total_amount}`, ipAddress);

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order', details: err.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        order_items: { include: { product: true, farmer: true } },
        user: true,
        payment: true,
      },
    });
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { order_id: Number(id) },
      include: {
        order_items: { include: { product: true, farmer: true } },
        user: true,
        payment: true,
      },
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order', details: err.message });
  }
};

export const getOrdersByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    const orders = await prisma.order.findMany({
      where: { user_id: Number(user_id) },
      include: {
        order_items: { include: { product: true, farmer: true } },
        user: true,
        payment: true,
      },
    });
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { total_amount, status, delivery_address } = req.body;
    
    // Get current order to check previous status
    const currentOrder = await prisma.order.findUnique({
      where: { order_id: Number(id) },
      include: {
        order_items: { include: { product: true } },
      },
    });

    if (!currentOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Update order
    const order = await prisma.order.update({
      where: { order_id: Number(id) },
      data: {
        total_amount,
        status,
        delivery_address,
      },
      include: {
        order_items: { include: { product: true, farmer: true } },
        user: true,
        payment: true,
      },
    });

    // Handle inventory updates based on status change
    if (status && status !== currentOrder.status) {
      // Reduce product quantity when order is DELIVERED
      if (status === 'DELIVERED') {
        for (const item of order.order_items) {
          const currentProduct = await prisma.product.findUnique({
            where: { product_id: item.product_id },
          });

          if (currentProduct) {
            const newQuantity = currentProduct.quantity - item.quantity;
            const newStatus = newQuantity <= 0 ? 'SOLD_OUT' : currentProduct.status;

            await prisma.product.update({
              where: { product_id: item.product_id },
              data: {
                quantity: Math.max(0, newQuantity), // Ensure quantity doesn't go negative
                status: newStatus,
              },
            });
          }
        }
      }

      // Restore product quantity if order is CANCELLED (only if previous status was DELIVERED)
      if (status === 'CANCELLED' && currentOrder.status === 'DELIVERED') {
        for (const item of order.order_items) {
          const currentProduct = await prisma.product.findUnique({
            where: { product_id: item.product_id },
          });

          if (currentProduct) {
            const newQuantity = currentProduct.quantity + item.quantity;
            const newStatus = newQuantity > 0 && currentProduct.status === 'SOLD_OUT' 
              ? 'AVAILABLE' 
              : currentProduct.status;

            await prisma.product.update({
              where: { product_id: item.product_id },
              data: {
                quantity: newQuantity,
                status: newStatus,
              },
            });
          }
        }
      }

      // Send notification to buyer if status changed
      if (['CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(status)) {
        await notifyBuyerOrderStatus(order.user_id, order, status);
      }

      // Log order status change
      const { ipAddress } = getRequestMetadata(req);
      await logTransaction(req.userId, LogActions.ORDER_STATUS_CHANGE, 'Order', Number(id), 
        `Order #${id} status changed from ${currentOrder.status} to ${status}`, ipAddress);
    } else if (status || total_amount || delivery_address) {
      // Log general order update
      const { ipAddress } = getRequestMetadata(req);
      await logTransaction(req.userId, LogActions.ORDER_UPDATE, 'Order', Number(id), 
        `Updated order #${id}`, ipAddress);
    }

    res.status(200).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order', details: err.message });
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.order.delete({
      where: { order_id: Number(id) },
    });
    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete order', details: err.message });
  }
};

/**
 * Cancel an order
 * PUT /api/orders/:id/cancel
 */
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;
    const { cancellation_reason } = req.body;

    // Check if order exists
    const order = await prisma.order.findUnique({
      where: { order_id: Number(id) },
      include: {
        user: {
          include: {
            buyer: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if order belongs to user
    if (order.user_id !== user_id) {
      return res.status(403).json({ error: 'You can only cancel your own orders' });
    }

    // Check if order can be cancelled
    if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
      return res.status(400).json({ 
        error: `Cannot cancel order with status: ${order.status}` 
      });
    }

    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { order_id: Number(id) },
      data: {
        status: 'CANCELLED',
      },
      include: {
        order_items: { include: { product: true, farmer: true } },
        user: {
          include: {
            buyer: true,
          },
        },
        payment: true,
      },
    });

    // Notify about cancellation
    await notifyBuyerOrderStatus(user_id, updatedOrder, 'CANCELLED');

    // Log order cancellation
    const { ipAddress } = getRequestMetadata(req);
    await logTransaction(user_id, LogActions.ORDER_CANCEL, 'Order', Number(id), 
      `Cancelled order #${id}`, ipAddress);

    res.status(200).json(updatedOrder);
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel order', details: err.message });
  }
};

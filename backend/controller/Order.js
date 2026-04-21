import prisma from '../config/prismaClient.js';
import { notifyFarmerNewOrder, notifyVendorNewOrder, notifyBuyerOrderStatus } from '../services/notificationService.js';
import { logTransaction, LogActions, getRequestMetadata } from '../services/loggingService.js';

const mapVendorAsFarmer = (vendor) => {
  if (!vendor) return null;
  return {
    farmer_id: vendor.vendor_id,
    user_id: vendor.user_id,
    first_name: vendor.first_name,
    last_name: vendor.last_name,
    phone: vendor.phone,
    province: vendor.province,
    district: vendor.district,
    municipality: vendor.municipality,
    profile_image: vendor.profile_image || null,
    is_verified: vendor.is_verified,
    pan_image: vendor.pan_image || null,
    license_image: vendor.license_image || null,
  };
};

const mapOrderItemForResponse = (item) => {
  const mappedProduct = item.product
    ? {
      ...item.product,
      farmer_id: item.product.farmer_id ?? item.product.vendor_id ?? null,
      farmer: item.product.farmer || mapVendorAsFarmer(item.product.vendor),
    }
    : null;

  return {
    ...item,
    farmer_id: item.farmer_id ?? item.vendor_id ?? null,
    farmer: item.farmer || mapVendorAsFarmer(item.vendor),
    product: mappedProduct,
  };
};

const mapOrderForResponse = (order) => ({
  ...order,
  order_items: (order.order_items || []).map(mapOrderItemForResponse),
});

const orderInclude = {
  order_items: {
    include: {
      product: {
        include: {
          farmer: true,
          vendor: true,
        },
      },
      farmer: true,
      vendor: true,
    },
  },
  user: {
    include: {
      buyer: true,
    },
  },
  payment: true,
};

export const createOrder = async (req, res) => {
  try {
    const { user_id, total_amount, status, delivery_address, order_items } = req.body;
    const resolvedUserId = parseInt(user_id, 10) || req.userId;
    if (!resolvedUserId) {
      return res.status(400).json({ error: 'user_id is required' });
    }

    if (!Array.isArray(order_items) || order_items.length === 0) {
      return res.status(400).json({ error: 'order_items must be a non-empty array' });
    }

    const preparedItems = [];

    for (const item of order_items) {
      const product = await prisma.product.findUnique({
        where: { product_id: Number(item.product_id) },
      });

      if (!product) {
        return res.status(404).json({
          error: `Product with ID ${item.product_id} not found`,
        });
      }

      if (!product.farmer_id && !product.vendor_id) {
        return res.status(400).json({
          error: `Product "${product.name}" has no seller attached`,
        });
      }

      if (product.status === 'SOLD_OUT') {
        return res.status(400).json({
          error: `Product "${product.name}" is sold out`,
        });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          error: `Insufficient quantity for product "${product.name}". Available: ${product.quantity}, Requested: ${item.quantity}`,
        });
      }

      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unit_price ?? product.price);
      preparedItems.push({
        product_id: Number(item.product_id),
        farmer_id: product.farmer_id ?? null,
        vendor_id: product.vendor_id ?? null,
        quantity,
        unit_price: unitPrice,
        line_total: Number(item.line_total ?? (unitPrice * quantity)),
      });
    }

    const order = await prisma.order.create({
      data: {
        user_id: resolvedUserId,
        total_amount,
        status,
        delivery_address,
        order_items: {
          create: preparedItems,
        },
      },
      include: orderInclude,
    });

    const farmerIds = [...new Set(preparedItems.map((item) => item.farmer_id).filter(Boolean))];
    const vendorIds = [...new Set(preparedItems.map((item) => item.vendor_id).filter(Boolean))];

    const buyerName = order.user.buyer
      ? `${order.user.buyer.first_name} ${order.user.buyer.last_name}`.trim()
      : order.user.email;

    for (const farmerId of farmerIds) {
      await notifyFarmerNewOrder(farmerId, order, buyerName);
    }
    for (const vendorId of vendorIds) {
      await notifyVendorNewOrder(vendorId, order, buyerName);
    }

    const { ipAddress } = getRequestMetadata(req);
    await logTransaction(
      resolvedUserId,
      LogActions.ORDER_CREATE,
      'Order',
      order.order_id,
      `Created order #${order.order_id} worth रू${total_amount}`,
      ipAddress
    );

    res.status(201).json(mapOrderForResponse(order));
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order', details: err.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: orderInclude,
    });
    res.status(200).json(orders.map(mapOrderForResponse));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { order_id: Number(id) },
      include: orderInclude,
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.status(200).json(mapOrderForResponse(order));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order', details: err.message });
  }
};

export const getOrdersByUserId = async (req, res) => {
  try {
    const { user_id } = req.params;
    const orders = await prisma.order.findMany({
      where: { user_id: Number(user_id) },
      include: orderInclude,
    });
    res.status(200).json(orders.map(mapOrderForResponse));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders', details: err.message });
  }
};

export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { total_amount, status, delivery_address } = req.body;

    const currentOrder = await prisma.order.findUnique({
      where: { order_id: Number(id) },
      include: {
        order_items: true,
      },
    });

    if (!currentOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = await prisma.order.update({
      where: { order_id: Number(id) },
      data: {
        total_amount,
        status,
        delivery_address,
      },
      include: orderInclude,
    });

    if (status && status !== currentOrder.status) {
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
                quantity: Math.max(0, newQuantity),
                status: newStatus,
              },
            });
          }
        }
      }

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

      if (['CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(status)) {
        await notifyBuyerOrderStatus(order.user_id, order, status);
      }

      const { ipAddress } = getRequestMetadata(req);
      await logTransaction(
        req.userId,
        LogActions.ORDER_STATUS_CHANGE,
        'Order',
        Number(id),
        `Order #${id} status changed from ${currentOrder.status} to ${status}`,
        ipAddress
      );
    } else if (status || total_amount || delivery_address) {
      const { ipAddress } = getRequestMetadata(req);
      await logTransaction(req.userId, LogActions.ORDER_UPDATE, 'Order', Number(id), `Updated order #${id}`, ipAddress);
    }

    res.status(200).json(mapOrderForResponse(order));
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

export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;
    const { reason } = req.body;

    if (!reason || String(reason).trim().length === 0) {
      return res.status(400).json({ error: 'Cancellation reason is required' });
    }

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

    if (order.user_id !== user_id) {
      return res.status(403).json({ error: 'You can only cancel your own orders' });
    }

    if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
      return res.status(400).json({
        error: `Cannot cancel order with status: ${order.status}`,
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { order_id: Number(id) },
      data: {
        status: 'CANCELLED',
        cancel_reason: String(reason).trim(),
      },
      include: orderInclude,
    });

    await notifyBuyerOrderStatus(user_id, updatedOrder, 'CANCELLED');

    const { ipAddress } = getRequestMetadata(req);
    await logTransaction(user_id, LogActions.ORDER_CANCEL, 'Order', Number(id), `Cancelled order #${id}`, ipAddress);

    res.status(200).json(mapOrderForResponse(updatedOrder));
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel order', details: err.message });
  }
};

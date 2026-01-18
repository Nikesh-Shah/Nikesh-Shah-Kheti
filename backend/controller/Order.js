import prisma from '../config/prismaClient.js';
import {
  MSG_FAILED_TO_CREATE_PRODUCT,
  MSG_FAILED_TO_FETCH_PRODUCTS,
  MSG_PRODUCT_NOT_FOUND,
} from '../constants/message.constants.js';

export const createOrder = async (req, res) => {
  try {
    const { user_id, total_amount, status, delivery_address, order_items } = req.body;
    
    const order = await prisma.order.create({
      data: {
        user_id,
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
        user: true,
      },
    });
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

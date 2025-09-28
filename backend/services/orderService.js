import prisma from '../config/prismaClient.js';

export const createOrderFromCart = async (user_id, delivery_address) => {
  const cart = await prisma.cart.findUnique({
    where: { user_id },
    include: {
      cart_items: {
        include: { product: { include: { farmer: true, vendor: true } } },
      },
    },
  });

  if (!cart || cart.cart_items.length === 0) {
    throw new Error('Cart is empty');
  }

  let total_amount = 0;
  const order_items = [];

  for (const item of cart.cart_items) {
    const line_total = item.product.price * item.quantity;
    total_amount += line_total;

    order_items.push({
      product_id: item.product_id,
      farmer_id: item.product.farmer_id,
      vendor_id: item.product.vendor_id,
      quantity: item.quantity,
      unit_price: item.product.price,
      line_total,
    });
  }

  const order = await prisma.order.create({
    data: {
      user_id,
      total_amount,
      status: 'PENDING',
      delivery_address,
      order_items: {
        create: order_items,
      },
    },
    include: {
      order_items: { include: { product: true, farmer: true, vendor: true } },
      user: true,
    },
  });

  await prisma.cartItem.deleteMany({
    where: { cart_id: cart.cart_id },
  });

  return order;
};

export const getOrdersByFarmer = async (farmer_id) => {
  return await prisma.orderItem.findMany({
    where: { OR: [{ farmer_id }, { vendor_id: farmer_id }] },
    include: {
      order: { include: { user: true } },
      product: true,
    },
  });
};

export const updateOrderStatus = async (order_id, status) => {
  return await prisma.order.update({
    where: { order_id },
    data: { status },
    include: {
      order_items: { include: { product: true } },
      user: true,
    },
  });
};

export const getOrderDetails = async (order_id) => {
  return await prisma.order.findUnique({
    where: { order_id },
    include: {
      order_items: {
        include: {
          product: { include: { category: true } },
          farmer: true,
          vendor: true,
        },
      },
      user: true,
      payment: true,
    },
  });
};

import prisma from '../config/prismaClient.js';

export const createPaymentForOrder = async (order_id, payment_method, amount) => {
  const order = await prisma.order.findUnique({
    where: { order_id },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  return await prisma.payment.create({
    data: {
      order_id,
      payment_method,
      amount,
      status: 'PENDING',
    },
  });
};

export const updatePaymentStatus = async (payment_id, status) => {
  const payment = await prisma.payment.update({
    where: { payment_id },
    data: { status },
    include: { order: true },
  });

  if (status === 'COMPLETED') {
    await prisma.order.update({
      where: { order_id: payment.order_id },
      data: { status: 'CONFIRMED' },
    });
  } else if (status === 'FAILED') {
    await prisma.order.update({
      where: { order_id: payment.order_id },
      data: { status: 'CANCELLED' },
    });
  }

  return payment;
};

export const getPaymentsByUser = async (user_id) => {
  return await prisma.payment.findMany({
    where: {
      order: {
        user_id,
      },
    },
    include: {
      order: { include: { order_items: true } },
    },
  });
};

export const verifyPaymentAmount = async (order_id, amount) => {
  const order = await prisma.order.findUnique({
    where: { order_id },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  return order.total_amount === amount;
};

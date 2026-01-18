import prisma from '../config/prismaClient.js';

export const createPayment = async (req, res) => {
  try {
    const { order_id, payment_method, amount, status } = req.body;
    
    const payment = await prisma.payment.create({
      data: {
        order_id,
        payment_method,
        amount,
        status,
      },
      include: { order: { include: { order_items: true, user: true } } },
    });
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create payment', details: err.message });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: { order: { include: { order_items: true, user: true } } },
    });
    res.status(200).json(payments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payments', details: err.message });
  }
};

export const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await prisma.payment.findUnique({
      where: { payment_id: Number(id) },
      include: { order: { include: { order_items: true, user: true } } },
    });
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.status(200).json(payment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payment', details: err.message });
  }
};

export const getPaymentByOrderId = async (req, res) => {
  try {
    const { order_id } = req.params;
    const payment = await prisma.payment.findUnique({
      where: { order_id: Number(order_id) },
      include: { order: { include: { order_items: true, user: true } } },
    });
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.status(200).json(payment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payment', details: err.message });
  }
};

export const updatePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_method, amount, status } = req.body;
    
    const payment = await prisma.payment.update({
      where: { payment_id: Number(id) },
      data: {
        payment_method,
        amount,
        status,
      },
      include: { order: { include: { order_items: true, user: true } } },
    });
    res.status(200).json(payment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update payment', details: err.message });
  }
};

export const deletePayment = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.payment.delete({
      where: { payment_id: Number(id) },
    });
    res.status(200).json({ message: 'Payment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete payment', details: err.message });
  }
};

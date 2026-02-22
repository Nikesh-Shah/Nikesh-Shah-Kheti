import prisma from '../config/prismaClient.js';
import { initiateEsewaPayment, verifyEsewaPayment, checkTransactionStatus } from '../services/esewaService.js';
import { notifyPaymentStatus } from '../services/notificationService.js';
import { logTransaction, LogActions, getRequestMetadata } from '../services/loggingService.js';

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

export const initiateEsewa = async (req, res) => {
  try {
    const { order_id } = req.body;

    const order = await prisma.order.findUnique({
      where: { order_id: Number(order_id) },
      include: { payment: true },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const esewaData = initiateEsewaPayment(order.order_id, order.total_amount);

    let payment;
    if (order.payment) {
      payment = await prisma.payment.update({
        where: { payment_id: order.payment.payment_id },
        data: {
          payment_method: 'esewa',
          status: 'PENDING',
          transaction_uuid: esewaData.formData.transaction_uuid,
        },
      });
    } else {
      payment = await prisma.payment.create({
        data: {
          order_id: order.order_id,
          payment_method: 'esewa',
          amount: order.total_amount,
          status: 'PENDING',
          transaction_uuid: esewaData.formData.transaction_uuid,
        },
      });
    }

    // Log payment initiation
    const { ipAddress } = getRequestMetadata(req);
    await logTransaction(null, LogActions.PAYMENT_INITIATED, 'Payment', payment.payment_id, 
      `Initiated eSewa payment for order #${order_id}`, ipAddress);

    res.status(200).json({
      payment,
      esewaPaymentUrl: esewaData.paymentUrl,
      esewaFormData: esewaData.formData,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to initiate eSewa payment', details: err.message });
  }
};

export const verifyEsewa = async (req, res) => {
  try {
    const { data } = req.query; 

    if (!data) {
      return res.status(400).json({ error: 'Missing payment data from eSewa' });
    }

    const decodedData = JSON.parse(Buffer.from(data, 'base64').toString('utf-8'));
    const { transaction_uuid, transaction_code, status, total_amount } = decodedData;

    const isValid = verifyEsewaPayment(decodedData);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    const payment = await prisma.payment.findUnique({
      where: { transaction_uuid },
      include: { order: { include: { user: true } } },
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found for this transaction' });
    }

    const statusCheck = await checkTransactionStatus(transaction_uuid, total_amount);

    if (statusCheck.status === 'COMPLETE') {
      await prisma.payment.update({
        where: { payment_id: payment.payment_id },
        data: {
          status: 'COMPLETED',
          transaction_code: transaction_code || statusCheck.ref_id,
        },
      });

      await prisma.order.update({
        where: { order_id: payment.order_id },
        data: { status: 'CONFIRMED' },
      });

      if (payment.order?.user_id) {
        await notifyPaymentStatus(payment.order.user_id, payment, 'COMPLETED');
      }

      // Log successful payment
      await logTransaction(payment.order?.user_id, LogActions.PAYMENT_SUCCESS, 'Payment', payment.payment_id, 
        `Payment completed for order #${payment.order_id} - रू${total_amount}`);

      const FRONTEND_URL = process.env.FRONTEND_URL ;
      return res.redirect(`${FRONTEND_URL}/payment/esewa/success?order_id=${payment.order_id}`);
    } else {
      await prisma.payment.update({
        where: { payment_id: payment.payment_id },
        data: { status: 'FAILED' },
      });

      await prisma.order.update({
        where: { order_id: payment.order_id },
        data: { status: 'CANCELLED' },
      });

      // Log failed payment
      await logTransaction(payment.order?.user_id, LogActions.PAYMENT_FAILED, 'Payment', payment.payment_id, 
        `Payment failed for order #${payment.order_id}`);

      const FRONTEND_URL = process.env.FRONTEND_URL ;
      return res.redirect(`${FRONTEND_URL}/payment/esewa/failure?order_id=${payment.order_id}`);
    }
  } catch (err) {
    console.error('eSewa verification error:', err);
    const FRONTEND_URL = process.env.FRONTEND_URL ;
    return res.redirect(`${FRONTEND_URL}/payment/esewa/failure?error=${encodeURIComponent(err.message)}`);
  }
};

export const checkEsewaStatus = async (req, res) => {
  try {
    const { transaction_uuid } = req.params;

    const payment = await prisma.payment.findUnique({
      where: { transaction_uuid },
      include: { order: true },
    });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    const statusCheck = await checkTransactionStatus(transaction_uuid, payment.amount);
    res.status(200).json({ payment, esewaStatus: statusCheck });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check eSewa status', details: err.message });
  }
};

/**
 * Payment Reconciliation
 * Finds all PENDING eSewa payments older than `thresholdMinutes` (default 10),
 * re-checks their status with eSewa, and updates payment + order accordingly.
 * Call this from an admin endpoint or a cron job.
 */
export const reconcileEsewaPayments = async (req, res) => {
  try {
    const thresholdMinutes = Number(req.query.threshold_minutes) || 10;
    const thresholdDate = new Date(Date.now() - thresholdMinutes * 60 * 1000);

    // Find all PENDING esewa payments older than the threshold
    const pendingPayments = await prisma.payment.findMany({
      where: {
        payment_method: 'esewa',
        status: 'PENDING',
        transaction_uuid: { not: null },
        created_at: { lt: thresholdDate },
      },
      include: { order: { include: { user: true } } },
    });

    if (pendingPayments.length === 0) {
      return res.status(200).json({ message: 'No pending payments to reconcile', reconciled: [] });
    }

    const results = [];

    for (const payment of pendingPayments) {
      const result = { payment_id: payment.payment_id, transaction_uuid: payment.transaction_uuid, action: null, esewaStatus: null };

      try {
        const statusCheck = await checkTransactionStatus(payment.transaction_uuid, payment.amount);
        result.esewaStatus = statusCheck.status;

        if (statusCheck.status === 'COMPLETE') {
          await prisma.payment.update({
            where: { payment_id: payment.payment_id },
            data: {
              status: 'COMPLETED',
              transaction_code: statusCheck.ref_id || null,
            },
          });

          await prisma.order.update({
            where: { order_id: payment.order_id },
            data: { status: 'CONFIRMED' },
          });

          if (payment.order?.user_id) {
            await notifyPaymentStatus(payment.order.user_id, payment, 'COMPLETED');
          }

          await logTransaction(
            payment.order?.user_id,
            LogActions.PAYMENT_SUCCESS,
            'Payment',
            payment.payment_id,
            `[Reconciliation] Payment completed for order #${payment.order_id} - रू${payment.amount}`
          );

          result.action = 'MARKED_COMPLETED';

        } else if (['FAILED', 'AMBIGUOUS', 'NOT_FOUND'].includes(statusCheck.status)) {
          await prisma.payment.update({
            where: { payment_id: payment.payment_id },
            data: { status: 'FAILED' },
          });

          await prisma.order.update({
            where: { order_id: payment.order_id },
            data: { status: 'CANCELLED' },
          });

          await logTransaction(
            payment.order?.user_id,
            LogActions.PAYMENT_FAILED,
            'Payment',
            payment.payment_id,
            `[Reconciliation] Payment failed for order #${payment.order_id} (eSewa status: ${statusCheck.status})`
          );

          result.action = 'MARKED_FAILED';

        } else {
          // Still pending on eSewa side — leave as is
          result.action = 'SKIPPED_STILL_PENDING';
        }
      } catch (innerErr) {
        result.action = 'ERROR';
        result.error = innerErr.message;
      }

      results.push(result);
    }

    return res.status(200).json({
      message: `Reconciliation complete. Processed ${pendingPayments.length} payment(s).`,
      reconciled: results,
    });
  } catch (err) {
    res.status(500).json({ error: 'Reconciliation failed', details: err.message });
  }
};

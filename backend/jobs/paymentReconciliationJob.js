import cron from 'node-cron';
import prisma from '../config/prismaClient.js';
import { checkTransactionStatus } from '../services/esewaService.js';
import { notifyPaymentStatus } from '../services/notificationService.js';
import { logTransaction, LogActions } from '../services/loggingService.js';

const THRESHOLD_MINUTES = 1440; 

const runReconciliation = async () => {

  const thresholdDate = new Date(Date.now() - THRESHOLD_MINUTES * 60 * 1000);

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
    return;
  }


  for (const payment of pendingPayments) {
    try {
      const statusCheck = await checkTransactionStatus(payment.transaction_uuid, payment.amount);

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
          `[Cron Reconciliation] Payment completed for order #${payment.order_id} - रू${payment.amount}`
        );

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
          `[Cron Reconciliation] Payment failed for order #${payment.order_id} (eSewa: ${statusCheck.status})`
        );

      } 
    } catch (err) {
      console.error(`[Reconciliation] Error processing payment_id=${payment.payment_id}:`, err.message);
    }
  }

  console.log('[Reconciliation] Job complete.');
};


export const startPaymentReconciliationJob = () => {
  cron.schedule('0 0 * * *', () => {
    runReconciliation().catch((err) => {
    });
  });

};

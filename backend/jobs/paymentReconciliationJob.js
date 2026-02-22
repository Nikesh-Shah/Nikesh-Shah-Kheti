import cron from 'node-cron';
import prisma from '../config/prismaClient.js';
import { checkTransactionStatus } from '../services/esewaService.js';
import { notifyPaymentStatus } from '../services/notificationService.js';
import { logTransaction, LogActions } from '../services/loggingService.js';

const THRESHOLD_MINUTES = 10; // Only reconcile payments older than this

const runReconciliation = async () => {
  console.log('[Reconciliation] Starting payment reconciliation job...');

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
    console.log('[Reconciliation] No pending payments to reconcile.');
    return;
  }

  console.log(`[Reconciliation] Found ${pendingPayments.length} pending payment(s) to check.`);

  for (const payment of pendingPayments) {
    try {
      const statusCheck = await checkTransactionStatus(payment.transaction_uuid, payment.amount);
      console.log(`[Reconciliation] payment_id=${payment.payment_id} eSewa status=${statusCheck.status}`);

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
        console.log(`[Reconciliation] payment_id=${payment.payment_id} → COMPLETED`);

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
        console.log(`[Reconciliation] payment_id=${payment.payment_id} → FAILED`);

      } else {
        console.log(`[Reconciliation] payment_id=${payment.payment_id} → still pending on eSewa, skipping.`);
      }
    } catch (err) {
      console.error(`[Reconciliation] Error processing payment_id=${payment.payment_id}:`, err.message);
    }
  }

  console.log('[Reconciliation] Job complete.');
};

/**
 * Schedules reconciliation to run every 15 minutes.
 * Cron syntax: '* /15 * * * *' = every 15 minutes
 * Change to '* /30 * * * *' for every 30 minutes.
 */
export const startPaymentReconciliationJob = () => {
  cron.schedule('*/15 * * * *', () => {
    runReconciliation().catch((err) => {
      console.error('[Reconciliation] Unhandled error in cron job:', err.message);
    });
  });

  console.log('[Reconciliation] Cron job scheduled: every 15 minutes.');
};

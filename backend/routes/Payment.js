import express from 'express';
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  getPaymentByOrderId,
  updatePayment,
  deletePayment,
  initiateEsewa,
  verifyEsewa,
  checkEsewaStatus,
  reconcileEsewaPayments
} from '../controller/Payment.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// eSewa routes (must be before /:id to avoid conflict)
router.post('/esewa/initiate', initiateEsewa);
router.get('/esewa/verify', verifyEsewa);
router.get('/esewa/status/:transaction_uuid', checkEsewaStatus);
// Admin-only: manually trigger payment reconciliation
router.post('/esewa/reconcile', authenticate, authorize(['ADMIN']), reconcileEsewaPayments);

router.post('/', createPayment);
router.get('/', getAllPayments);
router.get('/:id', getPaymentById);
router.get('/order/:order_id', getPaymentByOrderId);
router.put('/:id', updatePayment);
router.delete('/:id', deletePayment);

export default router;

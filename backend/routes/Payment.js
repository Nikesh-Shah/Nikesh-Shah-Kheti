import express from 'express';
import {
  createPayment,
  getAllPayments,
  getPaymentById,
  getPaymentByOrderId,
  updatePayment,
  deletePayment
} from '../controller/Payment.js';

const router = express.Router();

router.post('/', createPayment);
router.get('/', getAllPayments);
router.get('/:id', getPaymentById);
router.get('/order/:order_id', getPaymentByOrderId);
router.put('/:id', updatePayment);
router.delete('/:id', deletePayment);

export default router;

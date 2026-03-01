import express from 'express';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByUserId,
  updateOrder,
  deleteOrder,
  cancelOrder,
} from '../controller/Order.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, createOrder);
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.get('/user/:user_id', getOrdersByUserId);
router.put('/:id', updateOrder);
router.put('/:id/cancel', authenticate, cancelOrder);
router.delete('/:id', deleteOrder);

export default router;

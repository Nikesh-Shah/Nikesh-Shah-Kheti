import express from 'express';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByUserId,
  updateOrder,
  deleteOrder
} from '../controller/Order.js';

const router = express.Router();

router.post('/', createOrder);
router.get('/', getAllOrders);
router.get('/:id', getOrderById);
router.get('/user/:user_id', getOrdersByUserId);
router.put('/:id', updateOrder);
router.delete('/:id', deleteOrder);

export default router;

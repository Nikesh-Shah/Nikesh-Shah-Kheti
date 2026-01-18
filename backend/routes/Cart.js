import express from 'express';
import {
  createCart,
  getAllCarts,
  getCartById,
  getCartByUserId,
  updateCart,
  deleteCart
} from '../controller/Cart.js';

const router = express.Router();

router.post('/', createCart);
router.get('/', getAllCarts);
router.get('/:id', getCartById);
router.get('/user/:user_id', getCartByUserId);
router.put('/:id', updateCart);
router.delete('/:id', deleteCart);

export default router;

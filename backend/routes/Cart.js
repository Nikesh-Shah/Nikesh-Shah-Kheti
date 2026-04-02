import express from 'express';
import {
  createCart,
  getAllCarts,
  getCartById,
  getCartByUserId,
  updateCart,
  deleteCart,
  addItemToCart,
  updateCartItem,
  removeItemFromCart,
  clearCart
} from '../controller/Cart.js';

const router = express.Router();

router.post('/', createCart);
router.get('/', getAllCarts);
router.get('/user/:user_id', getCartByUserId); 
router.get('/:id', getCartById);
router.put('/:id', updateCart);
router.delete('/:id', deleteCart);

router.post('/items', addItemToCart);
router.put('/items/:id', updateCartItem);
router.delete('/items/:id', removeItemFromCart);
router.post('/:id/clear', clearCart);

export default router;

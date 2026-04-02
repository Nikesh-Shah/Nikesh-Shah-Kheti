import express from 'express';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  checkWishlist,
  clearWishlist,
} from '../controller/Wishlist.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/user/:userId', getWishlist);

router.get('/check', checkWishlist);

router.post('/add', addToWishlist);

router.delete('/:id', removeFromWishlist);

router.delete('/user/:userId/clear', clearWishlist);

export default router;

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

// All routes require authentication
router.use(authenticate);

// Get user's wishlist
router.get('/user/:userId', getWishlist);

// Check if product is in wishlist
router.get('/check', checkWishlist);

// Add to wishlist
router.post('/add', addToWishlist);

// Remove from wishlist
router.delete('/:id', removeFromWishlist);

// Clear wishlist
router.delete('/user/:userId/clear', clearWishlist);

export default router;

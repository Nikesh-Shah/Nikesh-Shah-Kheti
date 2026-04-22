import express from 'express';
import {
  createReview,
  getAllReviews,
  getReviewsByProductId,
  getReviewsByUserId,
  updateReview,
  deleteReview,
  topRatingsByUser
} from '../controller/Review.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, createReview);
router.get('/', getAllReviews);
router.get('/product/:productId', getReviewsByProductId);
router.get('/user/:userId', getReviewsByUserId);
router.put('/:id', authenticate, updateReview);
router.delete('/:id', authenticate, deleteReview);
router.get('/top-ratings', topRatingsByUser);
export default router;

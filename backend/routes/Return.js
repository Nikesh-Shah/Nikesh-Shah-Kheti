import express from 'express';
import {
  createReturn,
  getAllReturns,
  getReturnsByUserId,
  getReturnById,
  updateReturnStatus,
  cancelReturn,
} from '../controller/Return.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, createReturn);
router.get('/', authenticate, getAllReturns);
router.get('/user/:userId', authenticate, getReturnsByUserId);
router.get('/:id', authenticate, getReturnById);
router.put('/:id', authenticate, updateReturnStatus);
router.delete('/:id', authenticate, cancelReturn);

export default router;

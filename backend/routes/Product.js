import express from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from '../controller/Product.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, authorize(['FARMER', 'VENDOR', 'ADMIN']), upload.array('images', 10), createProduct);
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.put('/:id', authenticate, authorize(['FARMER', 'VENDOR', 'ADMIN']), upload.array('images', 10), updateProduct);
router.delete('/:id', authenticate, authorize(['FARMER', 'VENDOR', 'ADMIN']), deleteProduct);

export default router;

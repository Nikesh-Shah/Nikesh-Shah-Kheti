import express from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../controller/Banner.js';

const router = express.Router();

router.get('/active', getActiveBanners);

router.use(authenticate);
router.use(authorize(['ADMIN']));

router.get('/', getAllBanners);
router.post('/', upload.single('image'), createBanner);
router.put('/:id', upload.single('image'), updateBanner);
router.delete('/:id', deleteBanner);

export default router;

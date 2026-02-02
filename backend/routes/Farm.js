import express from 'express';
import {
  createFarm,
  getAllFarms,
  getFarmById,
  getFarmsByFarmerId,
  updateFarm,
  deleteFarm
} from '../controller/Farm.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', authenticate, authorize(['FARMER']), createFarm);
router.get('/', authenticate, getAllFarms);
router.get('/:id', authenticate, getFarmById);
router.get('/farmer/:farmer_id', authenticate, getFarmsByFarmerId);
router.put('/:id', authenticate, authorize(['FARMER']), updateFarm);
router.delete('/:id', authenticate, authorize(['FARMER']), deleteFarm);

export default router;

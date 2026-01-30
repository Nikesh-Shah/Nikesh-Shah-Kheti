import express from 'express';
import {
  createFarm,
  getAllFarms,
  getFarmById,
  getFarmsByFarmerId,
  updateFarm,
  deleteFarm
} from '../controller/Farm.js';

const router = express.Router();

router.post('/', createFarm);
router.get('/', getAllFarms);
router.get('/:id', getFarmById);
router.get('/farmer/:farmer_id', getFarmsByFarmerId);
router.put('/:id', updateFarm);
router.delete('/:id', deleteFarm);

export default router;

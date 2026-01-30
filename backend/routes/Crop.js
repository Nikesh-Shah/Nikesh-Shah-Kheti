import express from 'express';
import {
  createCrop,
  getAllCrops,
  getCropById,
  getCropsByFieldId,
  getCropsByFarmerId,
  updateCrop,
  deleteCrop
} from '../controller/Crop.js';

const router = express.Router();

router.post('/', createCrop);
router.get('/', getAllCrops);
router.get('/:id', getCropById);
router.get('/field/:field_id', getCropsByFieldId);
router.get('/farmer/:farmer_id', getCropsByFarmerId);
router.put('/:id', updateCrop);
router.delete('/:id', deleteCrop);

export default router;

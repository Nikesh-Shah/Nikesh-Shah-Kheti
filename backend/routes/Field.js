import express from 'express';
import {
  createField,
  getAllFields,
  getFieldById,
  getFieldsByFarmId,
  assignDeviceToField,
  removeDeviceFromField,
  updateField,
  deleteField
} from '../controller/Field.js';

const router = express.Router();

router.post('/', createField);
router.get('/', getAllFields);
router.get('/:id', getFieldById);
router.get('/farm/:farm_id', getFieldsByFarmId);
router.post('/:id/assign-device', assignDeviceToField);
router.post('/:id/remove-device', removeDeviceFromField);
router.put('/:id', updateField);
router.delete('/:id', deleteField);

export default router;

import express from 'express';
import {
  createDevice,
  getAllDevices,
  getDeviceById,
  getDevicesByFarmerId,
  getDeviceByHardwareId,
  updateDevice,
  deleteDevice,
  updateDeviceStatus
} from '../controller/Device.js';

const router = express.Router();

router.post('/', createDevice);
router.get('/', getAllDevices);
router.get('/:id', getDeviceById);
router.get('/farmer/:farmer_id', getDevicesByFarmerId);
router.get('/hardware/:hardware_id', getDeviceByHardwareId);
router.put('/:id', updateDevice);
router.delete('/:id', deleteDevice);

// IoT Device Status Update - No auth required (for IoT devices)
router.put('/status/:hardware_id', updateDeviceStatus);

export default router;

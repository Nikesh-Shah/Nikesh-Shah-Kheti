import express from 'express';
import {
  createSensorReading,
  getAllSensorReadings,
  getSensorReadingById,
  getSensorReadingsByDeviceId,
  getLatestSensorReading,
  getLatestSensorReadingByFieldId,
  updateSensorReading,
  deleteSensorReading
} from '../controller/SensorReading.js';

const router = express.Router();

router.post('/', createSensorReading);
router.get('/', getAllSensorReadings);
router.get('/:id', getSensorReadingById);
router.get('/device/:device_id', getSensorReadingsByDeviceId);
router.get('/device/:device_id/latest', getLatestSensorReading);
router.get('/field/:field_id/latest', getLatestSensorReadingByFieldId);
router.put('/:id', updateSensorReading);
router.delete('/:id', deleteSensorReading);

export default router;

import express from 'express';
import {
  getCropPrediction,
  getMLHealth,
  getAllPredictions,
  getPredictionById,
  createPredictionForFarmer,
  addManualRecommendation,
  updatePrediction,
  deletePrediction,
  bulkDeletePredictions,
  getPredictionStats,
  getPredictionsByFarmer,
  getMLServiceStatus,
  getMyDistrictMonthlyRainfall,
  getCropGrowingTips,
  deletePredictionByFarmer,
  getDetailedCropGuide,
  regenerateCropGuide,
  farmChatAI
} from '../controller/ml.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/predict', authenticate, authorize(['FARMER']), getCropPrediction);
router.get('/my-rainfall', authenticate, authorize(['FARMER']), getMyDistrictMonthlyRainfall);
router.get('/my-predictions', authenticate, authorize(['FARMER']), getPredictionsByFarmer);
router.delete('/my-predictions/:id', authenticate, authorize(['FARMER']), deletePredictionByFarmer);
router.get('/crop-tips/:cropName', authenticate, getCropGrowingTips);
router.get('/crop-guide/:cropName', authenticate, getDetailedCropGuide);
router.post('/crop-guide/:cropName/regenerate', authenticate, authorize(['ADMIN']), regenerateCropGuide);
router.post('/farm-chat', authenticate, authorize(['FARMER']), farmChatAI);

router.get('/health', authenticate, getMLHealth);

router.get('/predictions', authenticate, authorize(['ADMIN']), getAllPredictions);
router.get('/predictions/stats', authenticate, authorize(['ADMIN']), getPredictionStats);
router.get('/predictions/:id', authenticate, authorize(['ADMIN']), getPredictionById);
router.post('/predictions', authenticate, authorize(['ADMIN']), createPredictionForFarmer);
router.post('/predictions/manual', authenticate, authorize(['ADMIN']), addManualRecommendation);
router.put('/predictions/:id', authenticate, authorize(['ADMIN']), updatePrediction);
router.delete('/predictions/bulk', authenticate, authorize(['ADMIN']), bulkDeletePredictions);
router.delete('/predictions/:id', authenticate, authorize(['ADMIN','FARMER']), deletePrediction);

router.get('/farmers/:farmerId/predictions', authenticate, authorize(['ADMIN']), getPredictionsByFarmer);

router.get('/status', authenticate, authorize(['ADMIN']), getMLServiceStatus);

export default router;

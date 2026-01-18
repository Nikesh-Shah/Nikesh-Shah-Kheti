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
  getMLServiceStatus
} from '../controller/ml.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Farmer route
router.post('/predict', authenticate, authorize(['FARMER']), getCropPrediction);

// Health check
router.get('/health', authenticate, getMLHealth);

// Admin routes for predictions CRUD
router.get('/predictions', authenticate, authorize(['ADMIN']), getAllPredictions);
router.get('/predictions/stats', authenticate, authorize(['ADMIN']), getPredictionStats);
router.get('/predictions/:id', authenticate, authorize(['ADMIN']), getPredictionById);
router.post('/predictions', authenticate, authorize(['ADMIN']), createPredictionForFarmer);
router.post('/predictions/manual', authenticate, authorize(['ADMIN']), addManualRecommendation);
router.put('/predictions/:id', authenticate, authorize(['ADMIN']), updatePrediction);
router.delete('/predictions/bulk', authenticate, authorize(['ADMIN']), bulkDeletePredictions);
router.delete('/predictions/:id', authenticate, authorize(['ADMIN']), deletePrediction);

// Admin route - predictions by farmer
router.get('/farmers/:farmerId/predictions', authenticate, authorize(['ADMIN']), getPredictionsByFarmer);

// Admin route - ML service status
router.get('/status', authenticate, authorize(['ADMIN']), getMLServiceStatus);

export default router;

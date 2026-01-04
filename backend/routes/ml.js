import express from 'express';
import { getCropPrediction, getMLHealth } from '../controller/ml.js';

const router = express.Router();

// POST /api/ml/predict - Get crop prediction
router.post('/predict', getCropPrediction);

// GET /api/ml/health - Check ML service health
router.get('/health', getMLHealth);

export default router;

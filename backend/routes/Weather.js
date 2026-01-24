import express from 'express';
import { getCurrentWeather, getWeatherHealth } from '../controller/Weather.js';

const router = express.Router();

// Public routes (no authentication required for weather data)
router.get('/current', getCurrentWeather);
router.get('/health', getWeatherHealth);

export default router;

import { predictCrop, checkMLHealth } from '../services/mlService.js';

/**
 * POST /api/ml/predict
 * Get crop recommendation
 */
export const getCropPrediction = async (req, res) => {
  try {
    const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

    // Validate required fields
    if ([nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall].some(v => v === undefined)) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall'
      });
    }

    // Create features array in the correct order
    const features = [
      Number(nitrogen),
      Number(phosphorus),
      Number(potassium),
      Number(temperature),
      Number(humidity),
      Number(ph),
      Number(rainfall)
    ];

    // Get prediction from ML API
    const prediction = await predictCrop(features);

    res.status(200).json({
      success: true,
      data: prediction
    });

  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get crop prediction'
    });
  }
};

/**
 * GET /api/ml/health
 * Check ML service status
 */
export const getMLHealth = async (req, res) => {
  try {
    const health = await checkMLHealth();
    res.status(200).json({
      success: true,
      mlService: health
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'ML service unavailable'
    });
  }
};

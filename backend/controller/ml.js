import { predictCrop, checkMLHealth } from '../services/mlService.js';
import { MSG_MISSING_FIELDS_FOR_PREDICTION,
  MSG_PREDICTION_ERROR,
  MSG_ML_SERVICE_UNAVAILABLE
} from '../constants/message.constants.js';

export const getCropPrediction = async (req, res) => {
  try {
    const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

    if ([nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall].some(v => v === undefined)) {
      return res.status(400).json({
        success: false,
        message: MSG_MISSING_FIELDS_FOR_PREDICTION
      });
    }

    const features = [
      Number(nitrogen),
      Number(phosphorus),
      Number(potassium),
      Number(temperature),
      Number(humidity),
      Number(ph),
      Number(rainfall)
    ];

    const prediction = await predictCrop(features);

    const aiRecommendation = await prisma.aiRecommendation.create({
      data: {
        farmer_id: req.user.farmer_id,
        recommended_crop: prediction.recommendedCrop,
      },
    });

    res.status(200).json({
      success: true,
      data: aiRecommendation
    });

  } catch (error) {
    console.error(MSG_PREDICTION_ERROR, error);
    res.status(500).json({
      success: false,
      message: error.message 
    });
  }
};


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
      message: MSG_ML_SERVICE_UNAVAILABLE
    });
  }
};

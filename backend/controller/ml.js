import { predictCrop, checkMLHealth } from '../services/mlService.js';
import { MSG_MISSING_FIELDS_FOR_PREDICTION,
  MSG_PREDICTION_ERROR,
  MSG_ML_SERVICE_UNAVAILABLE
} from '../constants/message.constants.js';
import prisma from '../config/prismaClient.js';
import { GoogleGenAI } from "@google/genai";
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONTH_COLUMN_MAP = {
  Jan: 'Jan_mm',
  Feb: 'Feb_mm',
  Mar: 'Mar_mm',
  Apr: 'Apr_mm',
  May: 'May_mm',
  Jun: 'Jun_mm',
  Jul: 'Jul_mm',
  Aug: 'Aug_mm',
  Sep: 'Sep_mm',
  Oct: 'Oct_mm',
  Nov: 'Nov_mm',
  Dec: 'Dec_mm'
};

let monthlyRainfallCache = null;

const isPrismaTimeoutError = (error) =>
  (error?.code && ['ETIMEDOUT', 'P1001'].includes(error.code)) ||
  String(error?.message || '').toUpperCase().includes('ETIMEDOUT');

const findFarmerByUserIdWithRetry = async (userId, retries = 1) => {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await prisma.farmer.findUnique({
        where: { user_id: userId }
      });
    } catch (error) {
      const canRetry = attempt < retries;
      if (isPrismaTimeoutError(error) && canRetry) {
        continue;
      }
      throw error;
    }
  }

  return null;
};

const normalizeDistrict = (district = '') => district.trim().toLowerCase();

const parseMonthlyRainfallCsv = (csvText) => {
  const lines = csvText.split(/\r?\n/).filter(Boolean);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((value) => value.trim());
    const row = {};

    headers.forEach((header, index) => {
      row[header] = values[index];
    });

    return row;
  });
};

const getMonthlyRainfallData = async () => {
  if (monthlyRainfallCache) {
    return monthlyRainfallCache;
  }

  const csvPath = path.join(__dirname, '..', 'data', 'nepal_rainfall_monthly.csv');
  const csvText = await fs.readFile(csvPath, 'utf-8');
  monthlyRainfallCache = parseMonthlyRainfallCsv(csvText);

  return monthlyRainfallCache;
};


export const getCropPrediction = async (req, res) => {
  try {
    const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

    if ([nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall].some(v => v === undefined)) {
      return res.status(400).json({
        success: false,
        message: MSG_MISSING_FIELDS_FOR_PREDICTION
      });
    }

    const farmer = await findFarmerByUserIdWithRetry(req.user.userId);

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found for this user'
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

    let growingTips = [];
    try {
      const ai = new GoogleGenAI({});
      
      const prompt = `Provide 3-4 simple,brief, practical growing tips for ${prediction.predicted_crop} crop. 
      Focus on: soil requirements, climate needs, irrigation, planting season, and best practices. 
      Keep each tip to one sentence. Return only the tips as a numbered list and in simple understandable english.`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview",
        contents: prompt
      });
      const text = response.text;
      
      growingTips = text
        .split('\n')
        .filter(line => line.trim() && (line.includes('-') || line.includes('•') || line.match(/^\d+\./)))
        .map(line => line.replace(/^[-•\d.)\s]+/, '').trim())
        .filter(tip => tip.length > 0)
        .slice(0, 5);
      
      if (growingTips.length === 0) {
        growingTips = [
          'Maintain optimal soil pH levels',
          'Ensure proper drainage',
          'Follow recommended fertilizer schedule'
        ];
      }
    } catch (error) {
      console.error('Error fetching tips from Gemini:', error);
      growingTips = [
        'Maintain optimal soil pH levels',
        'Ensure proper drainage',
        'Follow recommended fertilizer schedule'
      ];
    }

    const aiRecommendation = await prisma.aIRecommendation.create({
      data: {
        farmer_id: farmer.farmer_id,
        recommended_crop: prediction.predicted_crop,
        confidence: prediction.confidence,
        input_data: {
          nitrogen,
          phosphorus,
          potassium,
          temperature,
          humidity,
          ph,
          rainfall
        },
        growing_tips: growingTips
      },
    });

    res.status(200).json({
      success: true,
      data: {
        ...aiRecommendation,
        model_accuracy: prediction.model_accuracy
      }
    });

  } catch (error) {
    if (isPrismaTimeoutError(error)) {
      return res.status(503).json({
        success: false,
        message: 'Database service is temporarily unavailable. Please try again.'
      });
    }

    console.error(MSG_PREDICTION_ERROR, error.message || error);
    // Attach underlying error message for easier debugging
    const userMessage = `${MSG_PREDICTION_ERROR} ${error.message || ''}`.trim();
    res.status(500).json({
      success: false,
      message: userMessage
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

export const getAllPredictions = async (req, res) => {
  try {
    const { page = 1, limit = 10, farmerId, crop, startDate, endDate } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    if (farmerId) {
      where.farmer_id = parseInt(farmerId);
    }

    if (crop) {
      where.recommended_crop = {
        contains: crop,
        mode: 'insensitive'
      };
    }

    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) where.created_at.gte = new Date(startDate);
      if (endDate) where.created_at.lte = new Date(endDate);
    }

    const [predictions, total] = await Promise.all([
      prisma.aIRecommendation.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { created_at: 'desc' },
        include: {
          farmer: {
            select: {
              farmer_id: true,
              first_name: true,
              last_name: true,
              district: true,
              province: true
            }
          }
        }
      }),
      prisma.aIRecommendation.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: predictions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching predictions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch predictions'
    });
  }
};

export const getPredictionById = async (req, res) => {
  try {
    const { id } = req.params;

    const prediction = await prisma.aIRecommendation.findUnique({
      where: { rec_id: parseInt(id) },
      include: {
        farmer: {
          select: {
            farmer_id: true,
            first_name: true,
            last_name: true,
            phone: true,
            district: true,
            province: true,
            municipality: true
          }
        }
      }
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    res.status(200).json({
      success: true,
      data: prediction
    });
  } catch (error) {
    console.error('Error fetching prediction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prediction'
    });
  }
};


export const createPredictionForFarmer = async (req, res) => {
  try {
    const { farmerId, nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

    if (!farmerId) {
      return res.status(400).json({
        success: false,
        message: 'Farmer ID is required'
      });
    }

    if ([nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall].some(v => v === undefined)) {
      return res.status(400).json({
        success: false,
        message: MSG_MISSING_FIELDS_FOR_PREDICTION
      });
    }

    const farmer = await prisma.farmer.findUnique({
      where: { farmer_id: parseInt(farmerId) }
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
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

    const aiRecommendation = await prisma.aIRecommendation.create({
      data: {
        farmer_id: parseInt(farmerId),
        recommended_crop: prediction.predicted_crop
      },
      include: {
        farmer: {
          select: {
            first_name: true,
            last_name: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Prediction created successfully',
      data: aiRecommendation
    });
  } catch (error) {
    console.error(MSG_PREDICTION_ERROR, error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create prediction'
    });
  }
};


export const addManualRecommendation = async (req, res) => {
  try {
    const { farmerId, recommendedCrop } = req.body;

    if (!farmerId || !recommendedCrop) {
      return res.status(400).json({
        success: false,
        message: 'Farmer ID and recommended crop are required'
      });
    }

    const farmer = await prisma.farmer.findUnique({
      where: { farmer_id: parseInt(farmerId) }
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }

    const recommendation = await prisma.aIRecommendation.create({
      data: {
        farmer_id: parseInt(farmerId),
        recommended_crop: recommendedCrop
      },
      include: {
        farmer: {
          select: {
            first_name: true,
            last_name: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Recommendation added successfully',
      data: recommendation
    });
  } catch (error) {
    console.error('Error adding recommendation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add recommendation'
    });
  }
};


export const updatePrediction = async (req, res) => {
  try {
    const { id } = req.params;
    const { recommendedCrop } = req.body;

    if (!recommendedCrop) {
      return res.status(400).json({
        success: false,
        message: 'Recommended crop is required'
      });
    }

    const existing = await prisma.aIRecommendation.findUnique({
      where: { rec_id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    const updated = await prisma.aIRecommendation.update({
      where: { rec_id: parseInt(id) },
      data: { recommended_crop: recommendedCrop },
      include: {
        farmer: {
          select: {
            first_name: true,
            last_name: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Prediction updated successfully',
      data: updated
    });
  } catch (error) {
    console.error('Error updating prediction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update prediction'
    });
  }
};


export const deletePrediction = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.aIRecommendation.findUnique({
      where: { rec_id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    await prisma.aIRecommendation.delete({
      where: { rec_id: parseInt(id) }
    });

    res.status(200).json({
      success: true,
      message: 'Prediction deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting prediction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete prediction'
    });
  }
};


export const bulkDeletePredictions = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Array of prediction IDs is required'
      });
    }

    const result = await prisma.aIRecommendation.deleteMany({
      where: {
        rec_id: { in: ids.map(id => parseInt(id)) }
      }
    });

    res.status(200).json({
      success: true,
      message: `${result.count} predictions deleted successfully`
    });
  } catch (error) {
    console.error('Error bulk deleting predictions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete predictions'
    });
  }
};


export const getPredictionStats = async (req, res) => {
  try {
    const [
      totalPredictions,
      predictionsToday,
      predictionsThisWeek,
      predictionsThisMonth,
      cropDistribution,
      recentPredictions
    ] = await Promise.all([
      prisma.aIRecommendation.count(),

      prisma.aIRecommendation.count({
        where: {
          created_at: {
            gte: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      }),

      prisma.aIRecommendation.count({
        where: {
          created_at: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),

      prisma.aIRecommendation.count({
        where: {
          created_at: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      }),

      prisma.aIRecommendation.groupBy({
        by: ['recommended_crop'],
        _count: { recommended_crop: true },
        orderBy: { _count: { recommended_crop: 'desc' } },
        take: 10
      }),

      prisma.aIRecommendation.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        include: {
          farmer: {
            select: {
              first_name: true,
              last_name: true
            }
          }
        }
      })
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalPredictions,
        predictionsToday,
        predictionsThisWeek,
        predictionsThisMonth,
        cropDistribution: cropDistribution.map(c => ({
          crop: c.recommended_crop,
          count: c._count.recommended_crop
        })),
        recentPredictions
      }
    });
  } catch (error) {
    console.error('Error fetching prediction stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prediction statistics'
    });
  }
};


export const deletePredictionByFarmer = async (req, res) => {
  try {
    const { id } = req.params;
    
    const farmer = await prisma.farmer.findUnique({
      where: { user_id: req.user.userId }
    });
    
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found'
      });
    }

    const prediction = await prisma.aIRecommendation.findUnique({
      where: { rec_id: parseInt(id) }
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    if (prediction.farmer_id !== farmer.farmer_id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this prediction'
      });
    }

    await prisma.aIRecommendation.delete({
      where: { rec_id: parseInt(id) }
    });

    res.status(200).json({
      success: true,
      message: 'Prediction deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting prediction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete prediction'
    });
  }
};

export const getPredictionsByFarmer = async (req, res) => {
  try {
    let targetFarmerId;
    if (req.params.farmerId) {
      targetFarmerId = parseInt(req.params.farmerId);
    } else {
      const farmer = await prisma.farmer.findUnique({
        where: { user_id: req.user.userId }
      });
      
      if (!farmer) {
        return res.status(404).json({
          success: false,
          message: 'Farmer profile not found for this user'
        });
      }
      
      targetFarmerId = farmer.farmer_id;
    }
    
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const farmerInfo = await prisma.farmer.findUnique({
      where: { farmer_id: targetFarmerId },
      select: {
        farmer_id: true,
        first_name: true,
        last_name: true,
        province: true,
        district: true
      }
    });

    if (!farmerInfo) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }

    const [predictions, total] = await Promise.all([
      prisma.aIRecommendation.findMany({
        where: { farmer_id: targetFarmerId },
        skip,
        take: parseInt(limit),
        orderBy: { created_at: 'desc' }
      }),
      prisma.aIRecommendation.count({
        where: { farmer_id: targetFarmerId }
      })
    ]);

    res.status(200).json({
      success: true,
      data: {
        farmer: farmerInfo,
        predictions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching farmer predictions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch farmer predictions'
    });
  }
};


export const getMLServiceStatus = async (req, res) => {
  try {
    const health = await checkMLHealth();
    res.status(200).json({
      success: true,
      data: {
        status: 'online',
        ...health,
        checkedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      data: {
        status: 'offline',
        message: MSG_ML_SERVICE_UNAVAILABLE,
        checkedAt: new Date().toISOString()
      }
    });
  }
};

export const getMyDistrictMonthlyRainfall = async (req, res) => {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { user_id: req.user.userId },
      select: {
        farmer_id: true,
        district: true,
        province: true
      }
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found for this user'
      });
    }

    if (!farmer.district) {
      return res.status(400).json({
        success: false,
        message: 'Farmer district is not set'
      });
    }

    const rainfallData = await getMonthlyRainfallData();
    const districtRainfall = rainfallData.find(
      (row) => normalizeDistrict(row.District) === normalizeDistrict(farmer.district)
    );

    if (!districtRainfall) {
      return res.status(404).json({
        success: false,
        message: `No monthly rainfall data found for district: ${farmer.district}`
      });
    }

    const monthShortName = new Date().toLocaleString('en-US', { month: 'short' });
    const monthColumn = MONTH_COLUMN_MAP[monthShortName];
    const rainfallValue = Number(districtRainfall[monthColumn]);

    if (Number.isNaN(rainfallValue)) {
      return res.status(500).json({
        success: false,
        message: `Invalid rainfall value for ${farmer.district} in ${monthShortName}`
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        farmerId: farmer.farmer_id,
        district: districtRainfall.District,
        province: districtRainfall.Province || farmer.province || null,
        month: monthShortName,
        rainfall: rainfallValue,
        column: monthColumn
      }
    });
  } catch (error) {
    console.error('Error fetching district monthly rainfall:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch district monthly rainfall'
    });
  }
};

export const getCropGrowingTips = async (req, res) => {
  try {
    const { cropName } = req.params;

    if (!cropName) {
      return res.status(400).json({
        success: false,
        message: 'Crop name is required'
      });
    }

    const ai = new GoogleGenAI({});

    const prompt = `Provide 3-4 concise, practical growing tips for ${cropName} crop. 
    Focus on: soil requirements, climate needs, irrigation, planting season, and best practices. 
    Keep each tip to one sentence. Format as a simple array of strings. And everything must be in simplest English.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: prompt
    });
    const text = response.text;

    let tips;
    try {
      tips = JSON.parse(text);
    } catch {
      tips = text
        .split('\n')
        .filter(line => line.trim() && (line.includes('-') || line.includes('•') || line.match(/^\d+\./)))
        .map(line => line.replace(/^[-•\d.)\s]+/, '').trim())
        .filter(tip => tip.length > 0)
        .slice(0, 4);
    }

    res.status(200).json({
      success: true,
      data: {
        crop: cropName,
        tips: tips.length > 0 ? tips : [
          'Maintain optimal soil pH levels',
          'Ensure proper drainage',
          'Follow recommended fertilizer schedule'
        ],
        isFromGemini: true
      }
    });

  } catch (error) {
    res.status(200).json({
      success: true,
      data: {
        crop: req.params.cropName,
        tips: [
          'Maintain optimal soil pH levels',
          'Ensure proper drainage',
          'Follow recommended fertilizer schedule',
          'Monitor for pests and diseases regularly',
          'Ensure adequate sunlight exposure'
        ],
        isFromGemini: false,
        error: error.message
      }
    });
  }
};

export const getDetailedCropGuide = async (req, res) => {
  try {
    const { cropName } = req.params;

    if (!cropName) {
      return res.status(400).json({
        success: false,
        message: 'Crop name is required'
      });
    }

    const existingGuide = await prisma.cropGuide.findUnique({
      where: { crop_name: cropName }
    });

    if (existingGuide) {
      return res.status(200).json({
        success: true,
        data: existingGuide.guide_data,
        fromCache: true
      });
    }

    const ai = new GoogleGenAI({});
    
    const prompt = `Generate a comprehensive agricultural guide for ${cropName} crop in JSON format with the following structure:
{
  "crop": "${cropName}",
  "overview": {
    "description": "Brief description of the crop",
    "optimalConditions": {
      "temperature": "Temperature range",
      "humidity": "Humidity range",
      "soil": "Soil type and pH",
      "water": "Water requirements"
    }
  },
  "stages": [
    {
      "name": "Stage name",
      "duration": "Duration (e.g., 20-25 days)",
      "description": "Brief description",
      "tasks": ["Task 1", "Task 2", "Task 3", "Task 4", "Task 5"]
    }
  ],
  "careSchedule": [
    {
      "activity": "Activity name",
      "frequency": "How often",
      "timing": "When to do it",
      "notes": "Additional notes",
      "icon": "water|fertilizer|pest|prune"
    }
  ],
  "harvest": {
    "signs": ["Sign 1", "Sign 2", "Sign 3", "Sign 4"],
    "method": "Harvesting method description",
    "timing": "Best timing for harvest"
  },
  "postHarvest": {
    "handling": ["Step 1", "Step 2", "Step 3", "Step 4", "Step 5"],
    "storage": {
      "method": "Storage method",
      "temperature": "Storage temperature",
      "humidity": "Storage humidity",
      "shelfLife": "How long it lasts"
    },
    "sellBy": "Best time to sell",
    "tips": ["Tip 1", "Tip 2", "Tip 3", "Tip 4", "Tip 5"]
  }
}

Provide detailed, practical, and region-appropriate information for farmers. Include at least 5-6 growth stages with 5 tasks each. Make sure all information is accurate and actionable. Return ONLY valid JSON without any markdown formatting or code blocks.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: prompt
    });
    const text = response.text.trim();
    
    let jsonText = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    let guideData;
    try {
      guideData = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Received text:', jsonText);
      throw new Error('Failed to parse AI response as JSON');
    }

    await prisma.cropGuide.create({
      data: {
        crop_name: cropName,
        guide_data: guideData
      }
    });

    res.status(200).json({
      success: true,
      data: guideData,
      fromCache: false
    });

  } catch (error) {
    console.error('Error generating detailed crop guide:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate crop guide',
      error: error.message
    });
  }
};

export const regenerateCropGuide = async (req, res) => {
  try {
    const { cropName } = req.params;

    if (!cropName) {
      return res.status(400).json({
        success: false,
        message: 'Crop name is required'
      });
    }

    await prisma.cropGuide.deleteMany({
      where: { crop_name: cropName }
    });

    const ai = new GoogleGenAI({});
    
    const prompt = `Generate a comprehensive agricultural guide for ${cropName} crop in JSON format with the following structure and in simple understandable english:
{
  "crop": "${cropName}",
  "overview": {
    "description": "Brief description of the crop",
    "optimalConditions": {
      "temperature": "Temperature range",
      "humidity": "Humidity range",
      "soil": "Soil type and pH",
      "water": "Water requirements"
    }
  },
  "stages": [
    {
      "name": "Stage name",
      "duration": "Duration (e.g., 20-25 days)",
      "description": "Brief description",
      "tasks": ["Task 1", "Task 2", "Task 3", "Task 4", "Task 5"]
    }
  ],
  "careSchedule": [
    {
      "activity": "Activity name",
      "frequency": "How often",
      "timing": "When to do it",
      "notes": "Additional notes",
      "icon": "water|fertilizer|pest|prune"
    }
  ],
  "harvest": {
    "signs": ["Sign 1", "Sign 2", "Sign 3", "Sign 4"],
    "method": "Harvesting method description",
    "timing": "Best timing for harvest"
  },
  "postHarvest": {
    "handling": ["Step 1", "Step 2", "Step 3", "Step 4", "Step 5"],
    "storage": {
      "method": "Storage method",
      "temperature": "Storage temperature",
      "humidity": "Storage humidity",
      "shelfLife": "How long it lasts"
    },
    "sellBy": "Best time to sell",
    "tips": ["Tip 1", "Tip 2", "Tip 3", "Tip 4", "Tip 5"]
  }
}

Provide detailed, practical, and region-appropriate information for farmers. Include at least 5-6 growth stages with 5 tasks each. Make sure all information is accurate and actionable. Return ONLY valid JSON without any markdown formatting or code blocks.And use simplest englinsh`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: prompt
    });
    const text = response.text.trim();
    let jsonText = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    let guideData;
    try {
      guideData = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      throw new Error('Failed to parse AI response as JSON');
    }

    await prisma.cropGuide.create({
      data: {
        crop_name: cropName,
        guide_data: guideData
      }
    });

    res.status(200).json({
      success: true,
      data: guideData,
      message: 'Crop guide regenerated successfully'
    });

  } catch (error) {
    console.error('Error regenerating crop guide:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to regenerate crop guide',
      error: error.message
    });
  }
};

export const farmChatAI = async (req, res) => {
  try {
    const { farm, message, history = [] } = req.body;

    if (!farm || !message) {
      return res.status(400).json({ success: false, message: 'Farm data and message are required' });
    }

    const farmContext = `Farm Name: ${farm.name}
Location: ${farm.location}
Area: ${farm.area} ${farm.area_unit}
Soil Type: ${farm.soil_type }
Current Crop: ${farm.current_crop }`.trim();

    const conversationHistory = history
      .map(msg => `${msg.role === 'user' ? 'Farmer' : 'AI Assistant'}: ${msg.content}`)
      .join('\n');

    const prompt = `You are a helpful agricultural AI assistant. A farmer is asking questions about their specific farm. Give practical, concise advice tailored to their farm details. Use simple English.

Farm Details:
${farmContext}
${conversationHistory ? `\nPrevious conversation:\n${conversationHistory}\n` : ''}
Farmer: ${message}
AI Assistant:`;

    const ai = new GoogleGenAI({});
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: prompt
    });

    const reply = response.text.trim();
    res.status(200).json({ success: true, reply });

  } catch (error) {
    console.error('Farm chat AI error:', error);
    res.status(500).json({ success: false, message: 'Failed to get AI response', error: error.message });
  }
};

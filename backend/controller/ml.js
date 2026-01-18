import { predictCrop, checkMLHealth } from '../services/mlService.js';
import { MSG_MISSING_FIELDS_FOR_PREDICTION,
  MSG_PREDICTION_ERROR,
  MSG_ML_SERVICE_UNAVAILABLE
} from '../constants/message.constants.js';
import prisma from '../config/prismaClient.js';

export const getCropPrediction = async (req, res) => {
  try {
    const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

    if ([nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall].some(v => v === undefined)) {
      return res.status(400).json({
        success: false,
        message: MSG_MISSING_FIELDS_FOR_PREDICTION
      });
    }

    const farmer = await prisma.farmer.findUnique({
      where: { user_id: req.user.userId }
    });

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

    const aiRecommendation = await prisma.aIRecommendation.create({
      data: {
        farmer_id: farmer.farmer_id,
        recommended_crop: prediction.predicted_crop, 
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

/**
 * Get a single prediction by ID
 */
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

    // Verify farmer exists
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

    // Verify farmer exists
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


export const getPredictionsByFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const farmer = await prisma.farmer.findUnique({
      where: { farmer_id: parseInt(farmerId) },
      select: {
        farmer_id: true,
        first_name: true,
        last_name: true,
        province: true,
        district: true
      }
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }

    const [predictions, total] = await Promise.all([
      prisma.aIRecommendation.findMany({
        where: { farmer_id: parseInt(farmerId) },
        skip,
        take: parseInt(limit),
        orderBy: { created_at: 'desc' }
      }),
      prisma.aIRecommendation.count({
        where: { farmer_id: parseInt(farmerId) }
      })
    ]);

    res.status(200).json({
      success: true,
      data: {
        farmer,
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


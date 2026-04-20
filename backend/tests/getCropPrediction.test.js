import { jest } from '@jest/globals';

const mockPrisma = {
  farmer: {
    findUnique: jest.fn(),
  },
  aIRecommendation: {
    create: jest.fn(),
  },
};

jest.unstable_mockModule('../config/prismaClient.js', () => ({
  default: mockPrisma,
}));

jest.unstable_mockModule('../services/mlService.js', () => ({
  predictCrop: jest.fn(),
  checkMLHealth: jest.fn(),
}));

jest.unstable_mockModule('@google/genai', () => ({
  GoogleGenAI: class GoogleGenAIMock {
    constructor() {
      this.models = {
        generateContent: jest.fn(async () => ({
          text: '1. Tip one\n2. Tip two\n3. Tip three',
        })),
      };
    }
  },
}));

const { getCropPrediction } = await import('../controller/ml.js');
const { predictCrop } = await import('../services/mlService.js');
const { MSG_MISSING_FIELDS_FOR_PREDICTION } = await import('../constants/message.constants.js');

const makeRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

describe('ml controller - getCropPrediction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns prediction with AI tips', async () => {
    const req = {
      body: {
        nitrogen: 10,
        phosphorus: 20,
        potassium: 30,
        temperature: 25,
        humidity: 60,
        ph: 6.5,
        rainfall: 200,
      },
      user: { userId: 99 },
    };
    const res = makeRes();

    mockPrisma.farmer.findUnique.mockResolvedValue({ farmer_id: 7 });
    predictCrop.mockResolvedValue({
      predicted_crop: 'Wheat',
      confidence: 0.85,
      model_accuracy: 0.92,
    });
    mockPrisma.aIRecommendation.create.mockResolvedValue({
      rec_id: 1,
      farmer_id: 7,
      recommended_crop: 'Wheat',
      confidence: 0.85,
      growing_tips: ['Tip one', 'Tip two'],
    });

    await getCropPrediction(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          recommended_crop: 'Wheat',
          model_accuracy: 0.92,
        }),
      })
    );
  });

  it('rejects missing fields', async () => {
    const req = {
      body: {
        nitrogen: 10,
        phosphorus: 20,
      },
      user: { userId: 99 },
    };
    const res = makeRes();

    await getCropPrediction(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: MSG_MISSING_FIELDS_FOR_PREDICTION,
      })
    );
  });
});

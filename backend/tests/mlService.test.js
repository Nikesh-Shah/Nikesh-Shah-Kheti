import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { MSG_FAILED_TO_GET_PREDICTION, MSG_UNAVAILABLE } from '../constants/message.constants.js';

process.env.ML_API_URL = 'https://ml.example.com';

const mockAxiosPost = jest.fn();
const mockAxiosGet = jest.fn();

jest.unstable_mockModule('axios', () => ({
  default: {
    post: mockAxiosPost,
    get: mockAxiosGet,
  },
}));

let predictCrop;
let checkMLHealth;

beforeAll(async () => {
  const mod = await import('../services/mlService.js');
  predictCrop = mod.predictCrop;
  checkMLHealth = mod.checkMLHealth;
});

beforeEach(() => {
  mockAxiosPost.mockReset();
  mockAxiosGet.mockReset();
});

describe('mlService', () => {
  test('predictCrop returns API data', async () => {
    mockAxiosPost.mockResolvedValueOnce({ data: { crop: 'Rice', confidence: 0.9 } });

    const result = await predictCrop([1, 2, 3]);

    expect(mockAxiosPost).toHaveBeenCalledWith('https://ml.example.com/predict', { features: [1, 2, 3] });
    expect(result.crop).toBe('Rice');
  });

  test('predictCrop throws standardized error when API fails', async () => {
    mockAxiosPost.mockRejectedValueOnce(new Error('connection error'));

    await expect(predictCrop([1, 2])).rejects.toThrow(MSG_FAILED_TO_GET_PREDICTION);
  });

  test('checkMLHealth returns unavailable object on failure', async () => {
    mockAxiosGet.mockRejectedValueOnce(new Error('timeout'));

    const result = await checkMLHealth();
    expect(result.status).toBe(MSG_UNAVAILABLE);
  });
});

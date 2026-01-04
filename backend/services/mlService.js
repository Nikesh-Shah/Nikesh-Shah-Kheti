import axios from 'axios';

const ML_API_URL = process.env.ML_API_URL ;

/**
 * @param {Object} data 
 * @param {number[]} data.features 
 * @returns {Promise<Object>} 
 */
export const predictCrop = async (features) => {
  try {
    const response = await axios.post(`${ML_API_URL}/predict`, {
      features: features
    });
    return response.data;
  } catch (error) {
    console.error('ML API Error:', error.message);
    throw new Error('Failed to get prediction from ML service');
  }
};

/**
 * @returns {Promise<boolean>}
 */
export const checkMLHealth = async () => {
  try {
    const response = await axios.get(`${ML_API_URL}/`);
    return response.data;
  } catch (error) {
    return { status: 'unavailable', error: error.message };
  }
};

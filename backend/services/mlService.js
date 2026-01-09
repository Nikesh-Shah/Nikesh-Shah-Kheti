import axios from 'axios';
import { MSG_UNAVAILABLE, MSG_FAILED_TO_GET_PREDICTION,MSG_ML_API_ERROR ,


 } from '../constants/message.constants.js';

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
    console.error(MSG_ML_API_ERROR , error.message);
    throw new Error(MSG_FAILED_TO_GET_PREDICTION);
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
    return { status: MSG_UNAVAILABLE, error: error.message };
  }
};

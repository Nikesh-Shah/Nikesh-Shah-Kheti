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
    const url = `${ML_API_URL}/predict`;
    const body = { features };
    console.info('[ML Service] Sending prediction request to', url, 'payload:', body);
    const response = await axios.post(url, body, { timeout: 20000 });
    console.info('[ML Service] Received response status', response.status);
    return response.data;
  } catch (error) {
    // Log detailed axios error info for debugging
    const status = error.response?.status;
    const respData = error.response?.data;
    console.error('[ML Service] Error calling ML API:', {
      message: error.message,
      status,
      respData,
      stack: error.stack,
    });

    // Prefer ML API error message if available
    const mlMessage = (respData && (respData.message || respData.error || JSON.stringify(respData))) || error.message;
    throw new Error(`${MSG_FAILED_TO_GET_PREDICTION} ${mlMessage}`);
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

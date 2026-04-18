import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config({ override: process.env.NODE_ENV !== 'production' });

const cleanEnvValue = (value) => {
  if (typeof value !== 'string') return value;
  return value.trim().replace(/^['"]|['"]$/g, '');
};

const cloudName = cleanEnvValue(process.env.CLOUDINARY_CLOUD_NAME);
const apiKey = cleanEnvValue(process.env.CLOUDINARY_API_KEY);
const apiSecret = cleanEnvValue(process.env.CLOUDINARY_API_SECRET);

if (!cloudName || !apiKey || !apiSecret) {
  console.warn('Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.');
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  timeout: Number(process.env.CLOUDINARY_TIMEOUT_MS) || 120000,
});

export default cloudinary;

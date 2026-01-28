import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();


export const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ,
    port: parseInt(process.env.SMTP_PORT) ,
    secure: process.env.SMTP_SECURE === 'true', 
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

// Email sender details
export const emailConfig = {
  from: {
    name: process.env.EMAIL_FROM_NAME ,
    address: process.env.SMTP_USER ,
  },
};

// Verify email configuration
export const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('Email server is ready to send emails');
    return true;
  } catch (error) {
    console.error('Email configuration error:', error.message);
    return false;
  }
};

export default {
  createTransporter,
  emailConfig,
  verifyEmailConfig,
};

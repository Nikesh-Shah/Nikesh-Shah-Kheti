import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import mlRoutes from './routes/ml.js';
import productRoutes from './routes/Product.js';
import categoryRoutes from './routes/Category.js';
import cartRoutes from './routes/Cart.js';
import orderRoutes from './routes/Order.js';
import paymentRoutes from './routes/Payment.js';
import deviceRoutes from './routes/Device.js';
import sensorReadingRoutes from './routes/SensorReading.js';
import weatherRoutes from './routes/Weather.js';
import {MSG_SERVER_IS_RUNNING } from './constants/message.constants.js';
import cookieParser from 'cookie-parser';


dotenv.config();
const app = express();
const PORT = process.env.PORT;

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send(MSG_SERVER_IS_RUNNING);
});
app.use('/api/auth', authRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/sensor-readings', sensorReadingRoutes);
app.use('/api/weather', weatherRoutes);

app.listen(PORT, () => {
  console.log(`${MSG_SERVER_IS_RUNNING} ${PORT}`);
});
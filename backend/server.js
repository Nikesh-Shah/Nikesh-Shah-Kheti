import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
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
import userRoutes from './routes/User.js';
import chatRoutes from './routes/Chat.js';
import wishlistRoutes from './routes/Wishlist.js';
import reviewRoutes from './routes/Review.js';
import returnRoutes from './routes/Return.js';
import logRoutes from './routes/Log.js';
import farmRoutes from './routes/Farm.js';
import notificationRoutes from './routes/Notification.js';
import bannerRoutes from './routes/Banner.js';
import contactRoutes from './routes/Contact.js';
import statsRoutes from './routes/Stats.js';
import aboutRoutes from './routes/About.js';
import {MSG_SERVER_IS_RUNNING } from './constants/message.constants.js';
import cookieParser from 'cookie-parser';
import { initializeSocket } from './config/socket.js';
import { startPaymentReconciliationJob } from './jobs/paymentReconciliationJob.js';
import { startDeviceHealthCheckJob } from './jobs/deviceHealthCheckJob.js';
 


dotenv.config();
const app = express();
const server = createServer(app);
const PORT = process.env.PORT;

initializeSocket(server);

app.use(cors({
  origin: process.env.FRONTEND_URL ,
  credentials: true,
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
app.use('/api/category', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/sensor-readings', sensorReadingRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/about', aboutRoutes);

server.listen(PORT, () => {
  console.log(`${MSG_SERVER_IS_RUNNING} ${PORT}`);
  console.log('Socket.IO server initialized');
  startPaymentReconciliationJob();
  startDeviceHealthCheckJob();
});
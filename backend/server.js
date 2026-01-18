import express from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import mlRoutes from './routes/ml.js';
import productRoutes from './routes/Product.js';
import categoryRoutes from './routes/Category.js';
import cartRoutes from './routes/Cart.js';
import orderRoutes from './routes/Order.js';
import paymentRoutes from './routes/Payment.js';
import {MSG_SERVER_IS_RUNNING } from './constants/message.constants.js';
import cookieParser from 'cookie-parser';


dotenv.config();
const app = express();
const PORT = process.env.PORT;
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send(MSG_SERVER_IS_RUNNING);
});
app.use('/api/auth', authRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/product', productRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/order', orderRoutes);
app.use('/api/payment', paymentRoutes);

app.listen(PORT, () => {
  console.log(`${MSG_SERVER_IS_RUNNING} ${PORT}`);
});
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from './api/authApi';
import { mlApi } from './api/mlApi';
import { productApi } from './api/productApi';
import { categoryApi } from './api/categoryApi';
import { cartApi } from './api/cartApi';
import { orderApi } from './api/orderApi';
import { paymentApi } from './api/paymentApi';
import { deviceApi } from './api/deviceApi';
import { sensorReadingApi } from './api/sensorReadingApi';
import { weatherApi } from './api/weatherApi';
import { userApi } from './api/userApi';
import { earningsApi } from './api/earningsApi';
import { notificationApi } from './api/notificationApi';
import { farmApi } from './api/farmApi';
import { fieldApi } from './api/fieldApi';
import { cropApi } from './api/cropApi';
import chatApi from './api/chatApi';
import returnApi from './api/returnApi';
import reviewApi from './api/reviewApi';
import wishlistApi from './api/wishlistApi';
import authReducer from './slices/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [mlApi.reducerPath]: mlApi.reducer,
    [productApi.reducerPath]: productApi.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,
    [cartApi.reducerPath]: cartApi.reducer,
    [orderApi.reducerPath]: orderApi.reducer,
    [paymentApi.reducerPath]: paymentApi.reducer,
    [deviceApi.reducerPath]: deviceApi.reducer,
    [sensorReadingApi.reducerPath]: sensorReadingApi.reducer,
    [weatherApi.reducerPath]: weatherApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [earningsApi.reducerPath]: earningsApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [farmApi.reducerPath]: farmApi.reducer,
    [fieldApi.reducerPath]: fieldApi.reducer,
    [cropApi.reducerPath]: cropApi.reducer,
    [chatApi.reducerPath]: chatApi.reducer,
    [returnApi.reducerPath]: returnApi.reducer,
    [reviewApi.reducerPath]: reviewApi.reducer,
    [wishlistApi.reducerPath]: wishlistApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(mlApi.middleware)
      .concat(productApi.middleware)
      .concat(categoryApi.middleware)
      .concat(cartApi.middleware)
      .concat(orderApi.middleware)
      .concat(paymentApi.middleware)
      .concat(deviceApi.middleware)
      .concat(sensorReadingApi.middleware)
      .concat(weatherApi.middleware)
      .concat(userApi.middleware)
      .concat(earningsApi.middleware)
      .concat(notificationApi.middleware)
      .concat(farmApi.middleware)
      .concat(fieldApi.middleware)
      .concat(cropApi.middleware)
      .concat(chatApi.middleware)
      .concat(returnApi.middleware)
      .concat(reviewApi.middleware)
      .concat(wishlistApi.middleware)
});

setupListeners(store.dispatch);

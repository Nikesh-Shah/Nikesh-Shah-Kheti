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
      .concat(weatherApi.middleware),
});

setupListeners(store.dispatch);

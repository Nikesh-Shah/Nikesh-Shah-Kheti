import {fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../slices/authSlice';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ;

const baseQueryWithAuth = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: 'include', 
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const baseQuery = async (args, api, extraOptions) => {
  const result = await baseQueryWithAuth(args, api, extraOptions);
  
  if (result.error && result.error.status === 401) {
    const errorData = result.error.data;
    if (errorData?.error === 'Unauthorized access' || 
        errorData?.message === 'Unauthorized access' ||
        !localStorage.getItem('token')) {
      api.dispatch(logout());
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }
  
  return result;
};

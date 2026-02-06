import {fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../slices/authSlice';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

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

// Wrapper to handle 401 errors and auto-logout
export const baseQuery = async (args, api, extraOptions) => {
  const result = await baseQueryWithAuth(args, api, extraOptions);
  
  // If we get a 401 Unauthorized error, only logout if it's a true auth failure
  if (result.error && result.error.status === 401) {
    const errorData = result.error.data;
    // Only logout if the error indicates "Unauthorized access" from auth middleware
    if (errorData?.error === 'Unauthorized access' || 
        errorData?.message === 'Unauthorized access' ||
        !localStorage.getItem('token')) {
      api.dispatch(logout());
      // Redirect to login page
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }
  
  return result;
};

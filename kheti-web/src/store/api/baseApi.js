import {fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Base URL for your API
const BASE_URL = import.meta.env.VITE_API_URL ;

export const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: 'include', // Include cookies for authentication
  prepareHeaders: (headers) => {
    // You can add custom headers here if needed
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

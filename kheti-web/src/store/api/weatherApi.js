import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const weatherApi = createApi({
  reducerPath: 'weatherApi',
  baseQuery,
  tagTypes: ['Weather'],
  endpoints: (builder) => ({
    getCurrentWeather: builder.query({
      query: ({ city = 'Kathmandu', lat, lon } = {}) => {
        const params = new URLSearchParams();
        if (city) params.append('city', city);
        if (lat) params.append('lat', lat);
        if (lon) params.append('lon', lon);
        
        return `/api/weather/current?${params.toString()}`;
      },
      providesTags: ['Weather'],
      // Cache weather data for 10 minutes (600 seconds)
      keepUnusedDataFor: 600,
    }),

    getWeatherHealth: builder.query({
      query: () => '/api/weather/health',
    }),
  }),
});

export const { 
  useGetCurrentWeatherQuery, 
  useGetWeatherHealthQuery,
  useLazyGetCurrentWeatherQuery,
} = weatherApi;

import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const sensorReadingApi = createApi({
  reducerPath: 'sensorReadingApi',
  baseQuery,
  tagTypes: ['SensorReading'],
  endpoints: (builder) => ({
    createSensorReading: builder.mutation({
      query: (reading) => ({
        url: '/api/sensor-reading',
        method: 'POST',
        body: reading,
      }),
      invalidatesTags: ['SensorReading'],
    }),

    getAllSensorReadings: builder.query({
      query: () => '/api/sensor-reading',
      providesTags: ['SensorReading'],
    }),

    getSensorReadingById: builder.query({
      query: (id) => `/api/sensor-reading/${id}`,
      providesTags: (result, error, id) => [{ type: 'SensorReading', id }],
    }),

    getSensorReadingsByDeviceId: builder.query({
      query: (deviceId) => `/api/sensor-reading/device/${deviceId}`,
      providesTags: (result, error, deviceId) => [{ type: 'SensorReading', id: `device-${deviceId}` }],
    }),

    getLatestSensorReading: builder.query({
      query: (deviceId) => `/api/sensor-reading/device/${deviceId}/latest`,
      providesTags: (result, error, deviceId) => [{ type: 'SensorReading', id: `device-${deviceId}-latest` }],
    }),

    updateSensorReading: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/sensor-reading/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'SensorReading', id }, 'SensorReading'],
    }),

    deleteSensorReading: builder.mutation({
      query: (id) => ({
        url: `/api/sensor-reading/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SensorReading'],
    }),
  }),
});

export const {
  useCreateSensorReadingMutation,
  useGetAllSensorReadingsQuery,
  useLazyGetAllSensorReadingsQuery,
  useGetSensorReadingByIdQuery,
  useLazyGetSensorReadingByIdQuery,
  useGetSensorReadingsByDeviceIdQuery,
  useLazyGetSensorReadingsByDeviceIdQuery,
  useGetLatestSensorReadingQuery,
  useLazyGetLatestSensorReadingQuery,
  useUpdateSensorReadingMutation,
  useDeleteSensorReadingMutation,
} = sensorReadingApi;

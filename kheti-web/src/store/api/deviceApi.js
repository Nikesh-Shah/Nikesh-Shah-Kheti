import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const deviceApi = createApi({
  reducerPath: 'deviceApi',
  baseQuery,
  tagTypes: ['Device', 'Farm'],
  endpoints: (builder) => ({
    createDevice: builder.mutation({
      query: (device) => ({
        url: '/devices',
        method: 'POST',
        body: device,
      }),
      invalidatesTags: ['Device', 'Farm'],
    }),

    getAllDevices: builder.query({
      query: () => '/devices',
      providesTags: ['Device'],
    }),

    getDeviceById: builder.query({
      query: (id) => `/devices/${id}`,
      providesTags: (result, error, id) => [{ type: 'Device', id }],
    }),

    getDevicesByFarmerId: builder.query({
      query: (farmerId) => `/devices/farmer/${farmerId}`,
      providesTags: (result, error, farmerId) => [
        { type: 'Device', id: `farmer-${farmerId}` },
        'Device', // Add general Device tag so all device queries refetch
      ],
    }),

    getDeviceByHardwareId: builder.query({
      query: (hardwareId) => `/devices/hardware/${hardwareId}`,
      providesTags: (result, error, hardwareId) => [{ type: 'Device', id: `hardware-${hardwareId}` }],
    }),

    updateDevice: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/devices/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Device', id }, 
        'Device',
        'Farm', // Invalidate farms to refresh device assignments in FarmCard
      ],
    }),

    deleteDevice: builder.mutation({
      query: (id) => ({
        url: `/devices/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Device', 'Farm'],
    }),
  }),
});

export const {
  useCreateDeviceMutation,
  useGetAllDevicesQuery,
  useLazyGetAllDevicesQuery,
  useGetDeviceByIdQuery,
  useLazyGetDeviceByIdQuery,
  useGetDevicesByFarmerIdQuery,
  useLazyGetDevicesByFarmerIdQuery,
  useGetDeviceByHardwareIdQuery,
  useLazyGetDeviceByHardwareIdQuery,
  useUpdateDeviceMutation,
  useDeleteDeviceMutation,
} = deviceApi;

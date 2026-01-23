import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const deviceApi = createApi({
  reducerPath: 'deviceApi',
  baseQuery,
  tagTypes: ['Device'],
  endpoints: (builder) => ({
    createDevice: builder.mutation({
      query: (device) => ({
        url: '/api/device',
        method: 'POST',
        body: device,
      }),
      invalidatesTags: ['Device'],
    }),

    getAllDevices: builder.query({
      query: () => '/api/device',
      providesTags: ['Device'],
    }),

    getDeviceById: builder.query({
      query: (id) => `/api/device/${id}`,
      providesTags: (result, error, id) => [{ type: 'Device', id }],
    }),

    getDevicesByFarmerId: builder.query({
      query: (farmerId) => `/api/device/farmer/${farmerId}`,
      providesTags: (result, error, farmerId) => [{ type: 'Device', id: `farmer-${farmerId}` }],
    }),

    getDeviceByHardwareId: builder.query({
      query: (hardwareId) => `/api/device/hardware/${hardwareId}`,
      providesTags: (result, error, hardwareId) => [{ type: 'Device', id: `hardware-${hardwareId}` }],
    }),

    updateDevice: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/device/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Device', id }, 'Device'],
    }),

    deleteDevice: builder.mutation({
      query: (id) => ({
        url: `/api/device/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Device'],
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

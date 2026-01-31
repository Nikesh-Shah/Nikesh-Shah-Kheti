import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const cropApi = createApi({
  reducerPath: 'cropApi',
  baseQuery,
  tagTypes: ['Crop'],
  endpoints: (builder) => ({
    createCrop: builder.mutation({
      query: (crop) => ({
        url: '/crops',
        method: 'POST',
        body: crop,
      }),
      invalidatesTags: ['Crop'],
    }),

    getAllCrops: builder.query({
      query: () => '/crops',
      providesTags: ['Crop'],
      transformResponse: (response) => response.data,
    }),

    getCropById: builder.query({
      query: (id) => `/crops/${id}`,
      providesTags: (result, error, id) => [{ type: 'Crop', id }],
      transformResponse: (response) => response.data,
    }),

    getCropsByFieldId: builder.query({
      query: (fieldId) => `/crops/field/${fieldId}`,
      providesTags: (result, error, fieldId) => [{ type: 'Crop', id: `field-${fieldId}` }],
      transformResponse: (response) => response.data,
    }),

    getCropsByFarmerId: builder.query({
      query: (farmerId) => `/crops/farmer/${farmerId}`,
      providesTags: (result, error, farmerId) => [{ type: 'Crop', id: `farmer-${farmerId}` }],
      transformResponse: (response) => response.data,
    }),

    updateCrop: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/crops/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Crop', id }, 'Crop'],
    }),

    deleteCrop: builder.mutation({
      query: (id) => ({
        url: `/crops/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Crop'],
    }),
  }),
});

export const {
  useCreateCropMutation,
  useGetAllCropsQuery,
  useLazyGetAllCropsQuery,
  useGetCropByIdQuery,
  useLazyGetCropByIdQuery,
  useGetCropsByFieldIdQuery,
  useLazyGetCropsByFieldIdQuery,
  useGetCropsByFarmerIdQuery,
  useLazyGetCropsByFarmerIdQuery,
  useUpdateCropMutation,
  useDeleteCropMutation,
} = cropApi;

import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const farmApi = createApi({
  reducerPath: 'farmApi',
  baseQuery,
  tagTypes: ['Farm'],
  endpoints: (builder) => ({
    createFarm: builder.mutation({
      query: (farm) => ({
        url: '/farms',
        method: 'POST',
        body: farm,
      }),
      invalidatesTags: ['Farm'],
    }),

    getAllFarms: builder.query({
      query: () => '/farms',
      providesTags: ['Farm'],
      transformResponse: (response) => response.data,
    }),

    getFarmById: builder.query({
      query: (id) => `/farms/${id}`,
      providesTags: (result, error, id) => [{ type: 'Farm', id }],
      transformResponse: (response) => response.data,
    }),

    getFarmsByFarmerId: builder.query({
      query: (farmerId) => `/farms/farmer/${farmerId}`,
      providesTags: (result, error, farmerId) => [{ type: 'Farm', id: `farmer-${farmerId}` }],
      transformResponse: (response) => response.data,
    }),

    updateFarm: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/farms/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Farm', id }, 'Farm'],
    }),

    deleteFarm: builder.mutation({
      query: (id) => ({
        url: `/farms/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Farm'],
    }),
  }),
});

export const {
  useCreateFarmMutation,
  useGetAllFarmsQuery,
  useLazyGetAllFarmsQuery,
  useGetFarmByIdQuery,
  useLazyGetFarmByIdQuery,
  useGetFarmsByFarmerIdQuery,
  useLazyGetFarmsByFarmerIdQuery,
  useUpdateFarmMutation,
  useDeleteFarmMutation,
} = farmApi;

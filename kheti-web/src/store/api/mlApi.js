import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const mlApi = createApi({
  reducerPath: 'mlApi',
  baseQuery,
  tagTypes: ['Prediction', 'MLHealth'],
  endpoints: (builder) => ({
    // Farmer endpoint
    getCropPrediction: builder.mutation({
      query: (data) => ({
        url: '/api/ml/predict',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Prediction'],
    }),

    // Health check
    getMLHealth: builder.query({
      query: () => '/api/ml/health',
      providesTags: ['MLHealth'],
    }),

    // Admin endpoints for predictions CRUD
    getAllPredictions: builder.query({
      query: () => '/api/ml/predictions',
      providesTags: ['Prediction'],
    }),

    getPredictionStats: builder.query({
      query: () => '/api/ml/predictions/stats',
      providesTags: ['Prediction'],
    }),

    getPredictionById: builder.query({
      query: (id) => `/api/ml/predictions/${id}`,
      providesTags: (result, error, id) => [{ type: 'Prediction', id }],
    }),

    createPredictionForFarmer: builder.mutation({
      query: (data) => ({
        url: '/api/ml/predictions',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Prediction'],
    }),

    addManualRecommendation: builder.mutation({
      query: (data) => ({
        url: '/api/ml/predictions/manual',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Prediction'],
    }),

    updatePrediction: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/ml/predictions/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Prediction', id }, 'Prediction'],
    }),

    deletePrediction: builder.mutation({
      query: (id) => ({
        url: `/api/ml/predictions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Prediction'],
    }),

    bulkDeletePredictions: builder.mutation({
      query: (ids) => ({
        url: '/api/ml/predictions/bulk',
        method: 'DELETE',
        body: { ids },
      }),
      invalidatesTags: ['Prediction'],
    }),

    getPredictionsByFarmer: builder.query({
      query: (farmerId) => `/api/ml/farmers/${farmerId}/predictions`,
      providesTags: (result, error, farmerId) => [{ type: 'Prediction', id: `farmer-${farmerId}` }],
    }),

    getMLServiceStatus: builder.query({
      query: () => '/api/ml/status',
      providesTags: ['MLHealth'],
    }),
  }),
});

export const {
  useGetCropPredictionMutation,
  useGetMLHealthQuery,
  useLazyGetMLHealthQuery,
  useGetAllPredictionsQuery,
  useLazyGetAllPredictionsQuery,
  useGetPredictionStatsQuery,
  useLazyGetPredictionStatsQuery,
  useGetPredictionByIdQuery,
  useLazyGetPredictionByIdQuery,
  useCreatePredictionForFarmerMutation,
  useAddManualRecommendationMutation,
  useUpdatePredictionMutation,
  useDeletePredictionMutation,
  useBulkDeletePredictionsMutation,
  useGetPredictionsByFarmerQuery,
  useLazyGetPredictionsByFarmerQuery,
  useGetMLServiceStatusQuery,
  useLazyGetMLServiceStatusQuery,
} = mlApi;

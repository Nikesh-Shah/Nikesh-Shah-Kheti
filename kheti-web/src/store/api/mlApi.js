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
        url: '/ml/predict',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Prediction'],
    }),

    // Health check
    getMLHealth: builder.query({
      query: () => '/ml/health',
      providesTags: ['MLHealth'],
    }),

    // Admin endpoints for predictions CRUD
    getAllPredictions: builder.query({
      query: () => '/ml/predictions',
      providesTags: ['Prediction'],
    }),

    getPredictionStats: builder.query({
      query: () => '/ml/predictions/stats',
      providesTags: ['Prediction'],
    }),

    getPredictionById: builder.query({
      query: (id) => `/ml/predictions/${id}`,
      providesTags: (result, error, id) => [{ type: 'Prediction', id }],
    }),

    createPredictionForFarmer: builder.mutation({
      query: (data) => ({
        url: '/ml/predictions',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Prediction'],
    }),

    addManualRecommendation: builder.mutation({
      query: (data) => ({
        url: '/ml/predictions/manual',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Prediction'],
    }),

    updatePrediction: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/ml/predictions/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Prediction', id }, 'Prediction'],
    }),

    deletePrediction: builder.mutation({
      query: (id) => ({
        url: `/ml/predictions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Prediction'],
    }),

    bulkDeletePredictions: builder.mutation({
      query: (ids) => ({
        url: '/ml/predictions/bulk',
        method: 'DELETE',
        body: { ids },
      }),
      invalidatesTags: ['Prediction'],
    }),

    getPredictionsByFarmer: builder.query({
      query: (farmerId) => farmerId ? `/ml/farmers/${farmerId}/predictions` : '/ml/my-predictions',
      providesTags: (result, error, farmerId) => [{ type: 'Prediction', id: farmerId ? `farmer-${farmerId}` : 'my-predictions' }],
    }),

    getMLServiceStatus: builder.query({
      query: () => '/ml/status',
      providesTags: ['MLHealth'],
    }),

    getCropGrowingTips: builder.query({
      query: (cropName) => `/ml/crop-tips/${cropName}`,
    }),

    getDetailedCropGuide: builder.query({
      query: (cropName) => `/ml/crop-guide/${cropName}`,
    }),

    farmChatAI: builder.mutation({
      query: (data) => ({
        url: '/ml/farm-chat',
        method: 'POST',
        body: data,
      }),
    }),

    deletePrediction: builder.mutation({
      query: (id) => ({
        url: `/ml/my-predictions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Prediction'],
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
  useGetCropGrowingTipsQuery,
  useLazyGetCropGrowingTipsQuery,
  useGetDetailedCropGuideQuery,
  useLazyGetDetailedCropGuideQuery,
  useFarmChatAIMutation,
} = mlApi;

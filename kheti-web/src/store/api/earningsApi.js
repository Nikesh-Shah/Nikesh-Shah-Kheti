import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const earningsApi = createApi({
  reducerPath: 'earningsApi',
  baseQuery,
  tagTypes: ['Earnings'],
  endpoints: (builder) => ({
    // Get farmer earnings summary
    getFarmerEarnings: builder.query({
      query: (farmerId) => `/api/payment/farmer/${farmerId}/earnings`,
      providesTags: ['Earnings'],
    }),

    // Get farmer transaction history
    getFarmerTransactions: builder.query({
      query: ({ farmerId, period }) => ({
        url: `/api/payment/farmer/${farmerId}/transactions`,
        params: period ? { period } : {},
      }),
      providesTags: ['Earnings'],
    }),

    // Get monthly earnings stats
    getMonthlyEarnings: builder.query({
      query: (farmerId) => `/api/payment/farmer/${farmerId}/monthly-stats`,
      providesTags: ['Earnings'],
    }),

    // Request withdrawal
    requestWithdrawal: builder.mutation({
      query: (withdrawalData) => ({
        url: '/api/payment/withdrawal',
        method: 'POST',
        body: withdrawalData,
      }),
      invalidatesTags: ['Earnings'],
    }),

    // Get withdrawal history
    getWithdrawalHistory: builder.query({
      query: (farmerId) => `/api/payment/farmer/${farmerId}/withdrawals`,
      providesTags: ['Earnings'],
    }),
  }),
});

export const {
  useGetFarmerEarningsQuery,
  useGetFarmerTransactionsQuery,
  useGetMonthlyEarningsQuery,
  useRequestWithdrawalMutation,
  useGetWithdrawalHistoryQuery,
} = earningsApi;

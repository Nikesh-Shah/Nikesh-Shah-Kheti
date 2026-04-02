import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const earningsApi = createApi({
  reducerPath: 'earningsApi',
  baseQuery,
  tagTypes: ['Earnings'],
  endpoints: (builder) => ({
    getFarmerEarnings: builder.query({
      query: (farmerId) => `/payment/farmer/${farmerId}/earnings`,
      providesTags: ['Earnings'],
    }),

    getFarmerTransactions: builder.query({
      query: ({ farmerId, period }) => ({
        url: `/payment/farmer/${farmerId}/transactions`,
        params: period ? { period } : {},
      }),
      providesTags: ['Earnings'],
    }),

    getMonthlyEarnings: builder.query({
      query: (farmerId) => `/payment/farmer/${farmerId}/monthly-stats`,
      providesTags: ['Earnings'],
    }),

    requestWithdrawal: builder.mutation({
      query: (withdrawalData) => ({
        url: '/payment/withdrawal',
        method: 'POST',
        body: withdrawalData,
      }),
      invalidatesTags: ['Earnings'],
    }),

    getWithdrawalHistory: builder.query({
      query: (farmerId) => `/payment/farmer/${farmerId}/withdrawals`,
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

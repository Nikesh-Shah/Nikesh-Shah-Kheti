import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const paymentApi = createApi({
  reducerPath: 'paymentApi',
  baseQuery,
  tagTypes: ['Payment'],
  endpoints: (builder) => ({
    createPayment: builder.mutation({
      query: (payment) => ({
        url: '/payments',
        method: 'POST',
        body: payment,
      }),
      invalidatesTags: ['Payment'],
    }),

    getAllPayments: builder.query({
      query: () => '/payments',
      providesTags: ['Payment'],
    }),

    getPaymentById: builder.query({
      query: (id) => `/payments/${id}`,
      providesTags: (result, error, id) => [{ type: 'Payment', id }],
    }),

    getPaymentByOrderId: builder.query({
      query: (orderId) => `/payments/order/${orderId}`,
      providesTags: (result, error, orderId) => [{ type: 'Payment', id: `order-${orderId}` }],
    }),

    updatePayment: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/payments/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Payment', id }, 'Payment'],
    }),

    deletePayment: builder.mutation({
      query: (id) => ({
        url: `/payments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Payment'],
    }),

    // eSewa: Initiate payment
    initiateEsewaPayment: builder.mutation({
      query: (data) => ({
        url: '/payments/esewa/initiate',
        method: 'POST',
        body: data,
      }),
    }),

    // eSewa: Check payment status
    checkEsewaStatus: builder.query({
      query: (transactionUuid) => `/payments/esewa/status/${transactionUuid}`,
    }),
  }),
});

export const {
  useCreatePaymentMutation,
  useGetAllPaymentsQuery,
  useLazyGetAllPaymentsQuery,
  useGetPaymentByIdQuery,
  useLazyGetPaymentByIdQuery,
  useGetPaymentByOrderIdQuery,
  useLazyGetPaymentByOrderIdQuery,
  useUpdatePaymentMutation,
  useDeletePaymentMutation,
  useInitiateEsewaPaymentMutation,
  useCheckEsewaStatusQuery,
} = paymentApi;

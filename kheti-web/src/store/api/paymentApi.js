import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const paymentApi = createApi({
  reducerPath: 'paymentApi',
  baseQuery,
  tagTypes: ['Payment'],
  endpoints: (builder) => ({
    createPayment: builder.mutation({
      query: (payment) => ({
        url: '/api/payment',
        method: 'POST',
        body: payment,
      }),
      invalidatesTags: ['Payment'],
    }),

    getAllPayments: builder.query({
      query: () => '/api/payment',
      providesTags: ['Payment'],
    }),

    getPaymentById: builder.query({
      query: (id) => `/api/payment/${id}`,
      providesTags: (result, error, id) => [{ type: 'Payment', id }],
    }),

    getPaymentByOrderId: builder.query({
      query: (orderId) => `/api/payment/order/${orderId}`,
      providesTags: (result, error, orderId) => [{ type: 'Payment', id: `order-${orderId}` }],
    }),

    updatePayment: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/payment/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Payment', id }, 'Payment'],
    }),

    deletePayment: builder.mutation({
      query: (id) => ({
        url: `/api/payment/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Payment'],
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
} = paymentApi;

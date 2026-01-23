import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const orderApi = createApi({
  reducerPath: 'orderApi',
  baseQuery,
  tagTypes: ['Order'],
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (order) => ({
        url: '/api/order',
        method: 'POST',
        body: order,
      }),
      invalidatesTags: ['Order'],
    }),

    getAllOrders: builder.query({
      query: () => '/api/order',
      providesTags: ['Order'],
    }),

    getOrderById: builder.query({
      query: (id) => `/api/order/${id}`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),

    getOrdersByUserId: builder.query({
      query: (userId) => `/api/order/user/${userId}`,
      providesTags: (result, error, userId) => [{ type: 'Order', id: `user-${userId}` }],
    }),

    updateOrder: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/order/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Order', id }, 'Order'],
    }),

    deleteOrder: builder.mutation({
      query: (id) => ({
        url: `/api/order/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Order'],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetAllOrdersQuery,
  useLazyGetAllOrdersQuery,
  useGetOrderByIdQuery,
  useLazyGetOrderByIdQuery,
  useGetOrdersByUserIdQuery,
  useLazyGetOrdersByUserIdQuery,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
} = orderApi;

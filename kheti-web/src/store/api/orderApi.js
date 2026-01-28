import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const orderApi = createApi({
  reducerPath: 'orderApi',
  baseQuery,
  tagTypes: ['Order'],
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (order) => ({
        url: '/api/orders',
        method: 'POST',
        body: order,
      }),
      invalidatesTags: ['Order'],
    }),

    getAllOrders: builder.query({
      query: () => '/api/orders',
      providesTags: ['Order'],
    }),

    getOrderById: builder.query({
      query: (id) => `/api/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),

    getOrdersByUserId: builder.query({
      query: (userId) => `/api/orders/user/${userId}`,
      providesTags: (result, error, userId) => [{ type: 'Order', id: `user-${userId}` }],
    }),

    updateOrder: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/orders/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Order', id }, 'Order'],
    }),

    deleteOrder: builder.mutation({
      query: (id) => ({
        url: `/api/orders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Order'],
    }),

    // Cancel order
    cancelOrder: builder.mutation({
      query: (id) => ({
        url: `/api/orders/${id}/cancel`,
        method: 'PUT',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Order', id }, 'Order'],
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
  useCancelOrderMutation,
} = orderApi;

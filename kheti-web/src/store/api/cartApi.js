import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery,
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    createCart: builder.mutation({
      query: (cart) => ({
        url: '/api/cart',
        method: 'POST',
        body: cart,
      }),
      invalidatesTags: ['Cart'],
    }),

    getAllCarts: builder.query({
      query: () => '/api/cart',
      providesTags: ['Cart'],
    }),

    getCartById: builder.query({
      query: (id) => `/api/cart/${id}`,
      providesTags: (result, error, id) => [{ type: 'Cart', id }],
    }),

    getCartByUserId: builder.query({
      query: (userId) => `/api/cart/user/${userId}`,
      providesTags: (result, error, userId) => [{ type: 'Cart', id: `user-${userId}` }],
    }),

    updateCart: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/cart/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Cart', id }, 'Cart'],
    }),

    deleteCart: builder.mutation({
      query: (id) => ({
        url: `/api/cart/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const {
  useCreateCartMutation,
  useGetAllCartsQuery,
  useLazyGetAllCartsQuery,
  useGetCartByIdQuery,
  useLazyGetCartByIdQuery,
  useGetCartByUserIdQuery,
  useLazyGetCartByUserIdQuery,
  useUpdateCartMutation,
  useDeleteCartMutation,
} = cartApi;

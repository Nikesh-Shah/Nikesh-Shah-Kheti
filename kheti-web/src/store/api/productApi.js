import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const productApi = createApi({
  reducerPath: 'productApi',
  baseQuery,
  tagTypes: ['Product'],
  endpoints: (builder) => ({
    createProduct: builder.mutation({
      query: (product) => ({
        url: '/api/product',
        method: 'POST',
        body: product,
      }),
      invalidatesTags: ['Product'],
    }),

    getAllProducts: builder.query({
      query: () => '/api/product',
      providesTags: ['Product'],
    }),

    getProductById: builder.query({
      query: (id) => `/api/product/${id}`,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),

    updateProduct: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/product/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Product', id }, 'Product'],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/api/product/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product'],
    }),
  }),
});

export const {
  useCreateProductMutation,
  useGetAllProductsQuery,
  useLazyGetAllProductsQuery,
  useGetProductByIdQuery,
  useLazyGetProductByIdQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productApi;

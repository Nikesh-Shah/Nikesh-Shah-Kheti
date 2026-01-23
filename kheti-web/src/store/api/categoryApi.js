import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const categoryApi = createApi({
  reducerPath: 'categoryApi',
  baseQuery,
  tagTypes: ['Category'],
  endpoints: (builder) => ({
    createCategory: builder.mutation({
      query: (category) => ({
        url: '/api/category',
        method: 'POST',
        body: category,
      }),
      invalidatesTags: ['Category'],
    }),

    getAllCategories: builder.query({
      query: () => '/api/category',
      providesTags: ['Category'],
    }),

    getCategoryById: builder.query({
      query: (id) => `/api/category/${id}`,
      providesTags: (result, error, id) => [{ type: 'Category', id }],
    }),

    updateCategory: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/category/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Category', id }, 'Category'],
    }),

    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `/api/category/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category'],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useGetAllCategoriesQuery,
  useLazyGetAllCategoriesQuery,
  useGetCategoryByIdQuery,
  useLazyGetCategoryByIdQuery,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;

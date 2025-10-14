import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery,
  tagTypes: ['Users'],
  endpoints: (builder) => ({
    getAllUsers: builder.query({
      query: () => '/users',
      providesTags: ['Users'],
    }),
    getUserById: builder.query({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [{ type: 'Users', id }],
    }),
    getFarmerByUserId: builder.query({
      query: (userId) => `/users/farmer/${userId}`,
    }),
    updateFarmer: builder.mutation({
      query: ({ farmerId, formData }) => ({
        url: `/users/farmers/${farmerId}`,
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: ['Users'],
    }),
    verifyVendor: builder.mutation({
      query: (userId) => ({
        url: `/users/vendors/${userId}/verify`,
        method: 'PUT',
      }),
      invalidatesTags: ['Users'],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Users', id },
        'Users',
      ],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Users'],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetFarmerByUserIdQuery,
  useUpdateFarmerMutation,
  useVerifyVendorMutation,
} = userApi;

import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  tagTypes: ['Auth'],
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (credentials) => ({
        url: '/api/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: '/api/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    googleAuth: builder.query({
      query: (role = 'BUYER') => ({
        url: `/api/auth/google?role=${role}`,
        method: 'GET',
      }),
    }),
    googleCallback: builder.query({
      query: () => ({
        url: '/api/auth/google/callback',
        method: 'GET',
      }),
    }),
    completeOAuthProfile: builder.mutation({
      query: (profileData) => ({
        url: '/api/auth/complete-profile',
        method: 'POST',
        body: profileData,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGoogleAuthQuery,
  useLazyGoogleAuthQuery,
  useGoogleCallbackQuery,
  useLazyGoogleCallbackQuery,
  useCompleteOAuthProfileMutation,
} = authApi;

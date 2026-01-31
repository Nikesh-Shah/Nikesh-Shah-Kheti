import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const fieldApi = createApi({
  reducerPath: 'fieldApi',
  baseQuery,
  tagTypes: ['Field'],
  endpoints: (builder) => ({
    createField: builder.mutation({
      query: (field) => ({
        url: '/fields',
        method: 'POST',
        body: field,
      }),
      invalidatesTags: ['Field'],
    }),

    getAllFields: builder.query({
      query: () => '/fields',
      providesTags: ['Field'],
      transformResponse: (response) => response.data,
    }),

    getFieldById: builder.query({
      query: (id) => `/fields/${id}`,
      providesTags: (result, error, id) => [{ type: 'Field', id }],
      transformResponse: (response) => response.data,
    }),

    getFieldsByFarmId: builder.query({
      query: (farmId) => `/fields/farm/${farmId}`,
      providesTags: (result, error, farmId) => [{ type: 'Field', id: `farm-${farmId}` }],
      transformResponse: (response) => response.data,
    }),

    assignDeviceToField: builder.mutation({
      query: ({ id, device_id }) => ({
        url: `/fields/${id}/assign-device`,
        method: 'POST',
        body: { device_id },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Field', id }, 'Field'],
    }),

    removeDeviceFromField: builder.mutation({
      query: (id) => ({
        url: `/fields/${id}/remove-device`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Field', id }, 'Field'],
    }),

    updateField: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/fields/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Field', id }, 'Field'],
    }),

    deleteField: builder.mutation({
      query: (id) => ({
        url: `/fields/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Field'],
    }),
  }),
});

export const {
  useCreateFieldMutation,
  useGetAllFieldsQuery,
  useLazyGetAllFieldsQuery,
  useGetFieldByIdQuery,
  useLazyGetFieldByIdQuery,
  useGetFieldsByFarmIdQuery,
  useLazyGetFieldsByFarmIdQuery,
  useAssignDeviceToFieldMutation,
  useRemoveDeviceFromFieldMutation,
  useUpdateFieldMutation,
  useDeleteFieldMutation,
} = fieldApi;

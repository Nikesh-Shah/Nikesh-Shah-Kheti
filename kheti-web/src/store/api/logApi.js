import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const logApi = createApi({
  reducerPath: 'logApi',
  baseQuery,
  tagTypes: ['Logs', 'LogStats'],
  endpoints: (builder) => ({
    // Get logs with filters and pagination
    getLogs: builder.query({
      query: ({ page = 1, limit = 50, userId, action, entityType, startDate, endDate, search } = {}) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());
        if (userId) params.append('userId', userId.toString());
        if (action && action !== 'all') params.append('action', action);
        if (entityType && entityType !== 'all') params.append('entityType', entityType);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (search) params.append('search', search);
        return `/logs?${params.toString()}`;
      },
      providesTags: ['Logs'],
    }),

    // Get log statistics
    getLogStats: builder.query({
      query: () => '/logs/stats',
      providesTags: ['LogStats'],
    }),

    // Get available log action types
    getLogActions: builder.query({
      query: () => '/logs/actions',
      providesTags: ['LogStats'],
    }),

    // Export logs
    exportLogs: builder.mutation({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters?.userId) params.append('userId', filters.userId.toString());
        if (filters?.action) params.append('action', filters.action);
        if (filters?.startDate) params.append('startDate', filters.startDate);
        if (filters?.endDate) params.append('endDate', filters.endDate);
        return {
          url: `/logs/export?${params.toString()}`,
          method: 'GET',
          responseHandler: (response) => response.blob(),
        };
      },
    }),

    // Cleanup old logs
    cleanupLogs: builder.mutation({
      query: (daysOld = 90) => ({
        url: `/logs/cleanup?daysOld=${daysOld}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Logs', 'LogStats'],
    }),
  }),
});

export const {
  useGetLogsQuery,
  useLazyGetLogsQuery,
  useGetLogStatsQuery,
  useLazyGetLogStatsQuery,
  useGetLogActionsQuery,
  useLazyGetLogActionsQuery,
  useExportLogsMutation,
  useCleanupLogsMutation,
} = logApi;

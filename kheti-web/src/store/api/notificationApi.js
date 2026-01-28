import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseApi';

export const notificationApi = createApi({
  reducerPath: 'notificationApi',
  baseQuery,
  tagTypes: ['Notification'],
  endpoints: (builder) => ({
    // Get all notifications for a user
    getUserNotifications: builder.query({
      query: (userId) => `/api/notifications/user/${userId}`,
      providesTags: ['Notification'],
    }),

    // Get unread notification count
    getUnreadCount: builder.query({
      query: (userId) => `/api/notifications/user/${userId}/unread-count`,
      providesTags: ['Notification'],
    }),

    // Mark notification as read
    markAsRead: builder.mutation({
      query: (notificationId) => ({
        url: `/api/notifications/${notificationId}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),

    // Mark all notifications as read
    markAllAsRead: builder.mutation({
      query: (userId) => ({
        url: `/api/notifications/user/${userId}/read-all`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Notification'],
    }),

    // Delete notification
    deleteNotification: builder.mutation({
      query: (notificationId) => ({
        url: `/api/notifications/${notificationId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notification'],
    }),
  }),
});

export const {
  useGetUserNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationApi;

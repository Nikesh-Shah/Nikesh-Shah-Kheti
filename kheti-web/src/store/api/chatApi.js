import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const chatApi = createApi({
  reducerPath: "chatApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Chat", "Message"],
  endpoints: (builder) => ({
    getOrCreateChat: builder.mutation({
      query: ({ buyerId, farmerId }) => ({
        url: "/chat/create",
        method: "POST",
        body: { buyerId, farmerId },
      }),
      invalidatesTags: ["Chat"],
    }),

    // Get user's chats
    getUserChats: builder.query({
      query: (userId) => `/chat/user/${userId}`,
      providesTags: ["Chat"],
    }),

    // Get chat messages (initial load only, Socket.IO handles real-time)
    getChatMessages: builder.query({
      query: ({ chatId, limit = 50, before }) => {
        const params = new URLSearchParams();
        if (limit) params.append("limit", limit);
        if (before) params.append("before", before);
        
        return `/chat/${chatId}/messages?${params.toString()}`;
      },
      providesTags: (result, error, { chatId }) => [
        { type: "Message", id: chatId },
      ],
    }),

    // Send message
    sendMessage: builder.mutation({
      query: ({ chatId, senderId, text, encryptedText }) => ({
        url: "/chat/message",
        method: "POST",
        body: { chatId, senderId, text, encryptedText },
      }),
      invalidatesTags: (result, error, { chatId }) => [
        { type: "Message", id: chatId },
        "Chat",
      ],
    }),

    // Mark messages as read
    markMessagesAsRead: builder.mutation({
      query: ({ chatId, userId }) => ({
        url: "/chat/read",
        method: "PATCH",
        body: { chatId, userId },
      }),
      invalidatesTags: (result, error, { chatId }) => [
        { type: "Message", id: chatId },
        "Chat",
      ],
    }),

    // Delete chat
    deleteChat: builder.mutation({
      query: ({ chatId, userId }) => ({
        url: `/chat/${chatId}`,
        method: "DELETE",
        body: { userId },
      }),
      invalidatesTags: ["Chat"],
    }),

    // Get unread message count
    getUnreadMessageCount: builder.query({
      query: (userId) => `/chat/unread/${userId}`,
      providesTags: ["Message", "Chat"],
    }),
  }),
});

export const {
  useGetOrCreateChatMutation,
  useGetUserChatsQuery,
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useMarkMessagesAsReadMutation,
  useDeleteChatMutation,
  useGetUnreadMessageCountQuery,
} = chatApi;

export default chatApi;

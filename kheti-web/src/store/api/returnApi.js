import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const returnApi = createApi({
  reducerPath: "returnApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL ,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Return"],
  endpoints: (builder) => ({
    createReturn: builder.mutation({
      query: ({ orderId, userId, reason, description, refundAmount }) => ({
        url: "/returns",
        method: "POST",
        body: { order_id: orderId, user_id: userId, reason, description, refund_amount: refundAmount },
      }),
      invalidatesTags: ["Return"],
    }),

    getAllReturns: builder.query({
      query: () => "/returns",
      providesTags: ["Return"],
    }),

    getReturnsByUserId: builder.query({
      query: (userId) => `/returns/user/${userId}`,
      providesTags: ["Return"],
    }),

    getReturnById: builder.query({
      query: (returnId) => `/returns/${returnId}`,
      providesTags: (result, error, returnId) => [{ type: "Return", id: returnId }],
    }),

    updateReturnStatus: builder.mutation({
      query: ({ returnId, status, refundAmount }) => ({
        url: `/returns/${returnId}`,
        method: "PUT",
        body: { status, refund_amount: refundAmount },
      }),
      invalidatesTags: (result, error, { returnId }) => [
        { type: "Return", id: returnId },
        "Return",
      ],
    }),

    cancelReturn: builder.mutation({
      query: (returnId) => ({
        url: `/returns/${returnId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Return"],
    }),
  }),
});

export const {
  useCreateReturnMutation,
  useGetAllReturnsQuery,
  useGetReturnsByUserIdQuery,
  useGetReturnByIdQuery,
  useUpdateReturnStatusMutation,
  useCancelReturnMutation,
} = returnApi;

export default returnApi;

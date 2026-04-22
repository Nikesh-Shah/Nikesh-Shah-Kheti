import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./baseApi";
import { productApi } from "./productApi";

const reviewApi = createApi({
  reducerPath: "reviewApi",
  baseQuery,
  tagTypes: ["Review"],
  endpoints: (builder) => ({
    createReview: builder.mutation({
      query: ({ userId, productId, orderId, rating, comment }) => ({
        url: "/reviews",
        method: "POST",
        body: { user_id: userId, product_id: productId, order_id: orderId, rating, comment },
      }),
      invalidatesTags: ["Review"],
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        await queryFulfilled;
        dispatch(productApi.util.invalidateTags(["Product"]));
      },
    }),

    getAllReviews: builder.query({
      query: () => "/reviews",
      providesTags: ["Review"],
    }),

    getTopRatings: builder.query({
      query: () => "/reviews/top-ratings",
      providesTags: ["Review"],
    }),

    getReviewsByProductId: builder.query({
      query: (productId) => `/reviews/product/${productId}`,
      providesTags: (result, error, productId) => [{ type: "Review", id: `product-${productId}` }, "Review"],
    }),

    getReviewsByUserId: builder.query({
      query: (userId) => `/reviews/user/${userId}`,
      providesTags: (result, error, userId) => [{ type: "Review", id: `user-${userId}` }, "Review"],
    }),

    updateReview: builder.mutation({
      query: ({ reviewId, rating, comment }) => ({
        url: `/reviews/${reviewId}`,
        method: "PUT",
        body: { rating, comment },
      }),
      invalidatesTags: ["Review"],
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        await queryFulfilled;
        dispatch(productApi.util.invalidateTags(["Product"]));
      },
    }),

    deleteReview: builder.mutation({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Review"],
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        await queryFulfilled;
        dispatch(productApi.util.invalidateTags(["Product"]));
      },
    }),
  }),
});

export const {
  useCreateReviewMutation,
  useGetAllReviewsQuery,
  useGetTopRatingsQuery,
  useGetReviewsByProductIdQuery,
  useGetReviewsByUserIdQuery,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewApi;

export default reviewApi;

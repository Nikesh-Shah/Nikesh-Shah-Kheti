import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const reviewApi = createApi({
  reducerPath: "reviewApi",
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
  tagTypes: ["Review"],
  endpoints: (builder) => ({
    // Create review
    createReview: builder.mutation({
      query: ({ userId, productId, orderId, rating, comment }) => ({
        url: "/reviews",
        method: "POST",
        body: { user_id: userId, product_id: productId, order_id: orderId, rating, comment },
      }),
      invalidatesTags: ["Review"],
    }),

    // Get all reviews
    getAllReviews: builder.query({
      query: () => "/reviews",
      providesTags: ["Review"],
    }),

    // Get reviews by product ID
    getReviewsByProductId: builder.query({
      query: (productId) => `/reviews/product/${productId}`,
      providesTags: (result, error, productId) => [{ type: "Review", id: `product-${productId}` }],
    }),

    // Get reviews by user ID
    getReviewsByUserId: builder.query({
      query: (userId) => `/reviews/user/${userId}`,
      providesTags: (result, error, userId) => [{ type: "Review", id: `user-${userId}` }],
    }),

    // Update review
    updateReview: builder.mutation({
      query: ({ reviewId, rating, comment }) => ({
        url: `/reviews/${reviewId}`,
        method: "PUT",
        body: { rating, comment },
      }),
      invalidatesTags: (result, error, { reviewId }) => [
        { type: "Review", id: reviewId },
        "Review",
      ],
    }),

    // Delete review
    deleteReview: builder.mutation({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Review"],
    }),
  }),
});

export const {
  useCreateReviewMutation,
  useGetAllReviewsQuery,
  useGetReviewsByProductIdQuery,
  useGetReviewsByUserIdQuery,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewApi;

export default reviewApi;

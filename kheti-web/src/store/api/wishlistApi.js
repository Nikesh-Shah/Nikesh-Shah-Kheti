import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./baseApi";

const wishlistApi = createApi({
  reducerPath: "wishlistApi",
  baseQuery,
  tagTypes: ["Wishlist"],
  endpoints: (builder) => ({
    // Get user's wishlist
    getWishlist: builder.query({
      query: (userId) => `/wishlist/user/${userId}`,
      transformResponse: (response) => response.data || response,
      providesTags: ["Wishlist"],
    }),

    // Add product to wishlist
    addToWishlist: builder.mutation({
      query: ({ userId, productId }) => ({
        url: "/wishlist/add",
        method: "POST",
        body: { userId, productId },
      }),
      invalidatesTags: ["Wishlist"],
    }),

    // Remove product from wishlist
    removeFromWishlist: builder.mutation({
      query: (wishlistId) => ({
        url: `/wishlist/${wishlistId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),

    // Check if product is in wishlist
    checkWishlist: builder.query({
      query: ({ userId, productId }) => ({
        url: "/wishlist/check",
        params: { userId, productId },
      }),
      providesTags: (result, error, { productId }) => [
        { type: "Wishlist", id: `check-${productId}` },
      ],
    }),

    // Clear entire wishlist
    clearWishlist: builder.mutation({
      query: (userId) => ({
        url: `/wishlist/user/${userId}/clear`,
        method: "DELETE",
      }),
      invalidatesTags: ["Wishlist"],
    }),
  }),
});

export const {
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useCheckWishlistQuery,
  useClearWishlistMutation,
} = wishlistApi;

export default wishlistApi;

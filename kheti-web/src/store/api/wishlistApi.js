import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const wishlistApi = createApi({
  reducerPath: "wishlistApi",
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
  tagTypes: ["Wishlist"],
  endpoints: (builder) => ({
    // Get user's wishlist
    getWishlist: builder.query({
      query: (userId) => `/wishlist/${userId}`,
      providesTags: ["Wishlist"],
    }),

    // Add product to wishlist
    addToWishlist: builder.mutation({
      query: ({ userId, productId }) => ({
        url: "/wishlist",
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
        url: `/wishlist/clear/${userId}`,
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

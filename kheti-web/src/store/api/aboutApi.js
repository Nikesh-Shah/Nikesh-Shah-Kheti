import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./baseApi";

export const aboutApi = createApi({
  reducerPath: "aboutApi",
  baseQuery,
  tagTypes: ["About"],
  endpoints: (builder) => ({
    getAboutSettings: builder.query({
      query: () => "/about",
      providesTags: ["About"],
    }),
    updateAboutImages: builder.mutation({
      query: (formData) => ({
        url: "/about/images",
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["About"],
    }),
    updateAboutContent: builder.mutation({
      query: (payload) => ({
        url: "/about/content",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["About"],
    }),
  }),
});

export const {
  useGetAboutSettingsQuery,
  useUpdateAboutImagesMutation,
  useUpdateAboutContentMutation,
} = aboutApi;

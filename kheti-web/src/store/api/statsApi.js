import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./baseApi";

export const statsApi = createApi({
  reducerPath: "statsApi",
  baseQuery,
  tagTypes: ["Stats"],
  endpoints: (builder) => ({
    getPublicStats: builder.query({
      query: () => "/stats/summary",
      providesTags: ["Stats"],
    }),
  }),
});

export const { useGetPublicStatsQuery } = statsApi;

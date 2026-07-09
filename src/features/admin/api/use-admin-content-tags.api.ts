"use client";

import { useQuery } from "@tanstack/react-query";

import { adminApi } from "@/features/admin/api/admin.api";

export type ContentTagOption = {
  id: number;
  name: string;
  slug: string;
};

export const adminContentTagsQueryKey = ["admin", "tags", "all"] as const;

/** All content tags for pickers (articles, videos). */
export const useAdminContentTags = () => {
  return useQuery({
    queryKey: adminContentTagsQueryKey,
    queryFn: async () => {
      const response = await adminApi.list<ContentTagOption>("tags", {
        page: 0,
        limit: 100,
        sort: "name",
        order: "asc",
      });
      return (response.data.data ?? []).map((tag) => ({
        ...tag,
        id: Number(tag.id),
      }));
    },
    staleTime: 60_000,
  });
};

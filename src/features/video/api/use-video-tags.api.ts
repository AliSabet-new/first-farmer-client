"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

export type VideoTagOption = {
  id: number;
  name: string;
  slug: string;
};

export const videoTagsQueryKey = ["videos", "tags"] as const;

export const useVideoTags = () => {
  return useQuery({
    queryKey: videoTagsQueryKey,
    queryFn: async () => {
      const response = await api.get<{
        status: string;
        data?: VideoTagOption[];
      }>("/tags");

      return (response.data ?? []).map((tag) => ({
        ...tag,
        id: Number(tag.id),
      }));
    },
    staleTime: 120_000,
  });
};

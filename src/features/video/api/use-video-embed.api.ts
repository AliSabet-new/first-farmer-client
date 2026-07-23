"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type { ListingVideo, VideoStatusResponse } from "@/features/video/api/video.types";

export type VideoEmbedsResponse = {
  status: "success" | "error";
  message: string;
  data?: ListingVideo[];
};

export const videoEmbedQueryKey = (publicId: string) =>
  ["videos", "embed", publicId] as const;

export const videoEmbedsQueryKey = (publicIds: string[]) =>
  ["videos", "embed", "bulk", [...publicIds].sort().join(",")] as const;

export const useVideoEmbed = (publicId: string | null | undefined) => {
  const id = publicId?.trim() || "";

  return useQuery({
    queryKey: videoEmbedQueryKey(id),
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await api.get<VideoStatusResponse>(`/videos/embed/${id}`);
      if (res.status !== "success" || !res.data) {
        throw new Error(res.message || "ویدیو یافت نشد.");
      }
      return res.data;
    },
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useVideoEmbeds = (publicIds: string[]) => {
  const queryClient = useQueryClient();
  const unique = [...new Set(publicIds.map((id) => id.trim()).filter(Boolean))];

  return useQuery({
    queryKey: videoEmbedsQueryKey(unique),
    enabled: unique.length > 0,
    queryFn: async () => {
      let items: ListingVideo[] = [];

      if (unique.length === 1) {
        const res = await api.get<VideoStatusResponse>(`/videos/embed/${unique[0]}`);
        if (res.status !== "success" || !res.data) {
          throw new Error(res.message || "ویدیو یافت نشد.");
        }
        items = [res.data];
      } else {
        const res = await api.get<VideoEmbedsResponse>("/videos/embed", {
          params: { ids: unique.join(",") },
        });
        if (res.status !== "success" || !res.data) {
          throw new Error(res.message || "ویدیوها یافت نشدند.");
        }
        items = res.data;
      }

      for (const item of items) {
        queryClient.setQueryData(videoEmbedQueryKey(item.publicId), item);
      }

      return items;
    },
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

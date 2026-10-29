"use client";

import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import {
  normalizePodcastGroupDetail,
  normalizePodcastGroupSummary,
} from "@/features/blog/api/blog.utils";
import type {
  BlogPodcastGroupDetail,
  BlogPodcastGroupDetailApi,
  BlogPodcastGroupSummary,
  BlogPodcastGroupSummaryApi,
} from "@/features/blog/api/blog.types";

type PodcastGroupsListResponse = {
  status: string;
  message: string;
  data: BlogPodcastGroupSummaryApi[];
};

type PodcastGroupDetailResponse = {
  status: string;
  message: string;
  data: BlogPodcastGroupDetailApi;
};

export const useBlogPodcastGroups = (options: { enabled?: boolean } = {}) => {
  const enabled = options.enabled ?? true;

  const query = useQuery({
    queryKey: ["blog", "podcast-groups"] as const,
    enabled: enabled && Boolean(API_URL),
    queryFn: async () => {
      const response = await apiRequest<undefined, PodcastGroupsListResponse>(
        `${API_URL}/blog/podcast-groups`,
        "GET",
      );
      return (response.data ?? []).map(normalizePodcastGroupSummary);
    },
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    groups: (query.data ?? []) as BlogPodcastGroupSummary[],
    isInitialLoading: enabled && query.isLoading && !query.data,
  };
};

export const useBlogPodcastGroupDetail = (slug: string | null | undefined) => {
  const normalizedSlug = slug?.trim() || null;

  const query = useQuery({
    queryKey: ["blog", "podcast-group", normalizedSlug ?? "none"] as const,
    enabled: Boolean(API_URL && normalizedSlug),
    queryFn: async () => {
      const response = await apiRequest<undefined, PodcastGroupDetailResponse>(
        `${API_URL}/blog/podcast-groups/${encodeURIComponent(normalizedSlug!)}`,
        "GET",
      );
      if (!response.data) throw new Error("گروه پادکست یافت نشد");
      return normalizePodcastGroupDetail(response.data);
    },
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });

  return {
    ...query,
    group: (query.data ?? null) as BlogPodcastGroupDetail | null,
  };
};

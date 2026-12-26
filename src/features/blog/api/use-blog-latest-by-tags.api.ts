"use client";

import { useQueries, useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import {
  buildBlogFeedQuery,
  normalizeBlogPostItem,
} from "@/features/blog/api/blog.utils";
import type {
  BlogFeedApiResponse,
  BlogPostItem,
  BlogTagApiItem,
} from "@/features/blog/api/blog.types";

const fetchLatestForTag = async (
  slug: string,
  limit = 1,
): Promise<BlogPostItem[]> => {
  if (!API_URL || !slug.trim()) return [];

  const queryString = buildBlogFeedQuery(0, limit, { tag: slug });
  const response = await apiRequest<undefined, BlogFeedApiResponse>(
    `${API_URL}/blog/posts?${queryString}`,
    "GET",
  );

  return (response.data?.data ?? []).map(normalizeBlogPostItem);
};

export const useBlogLatestByTags = (
  tags: BlogTagApiItem[],
  options: { enabled?: boolean; podcastLimit?: number; limitPerTag?: number } = {},
) => {
  const enabled = options.enabled ?? true;
  const limitPerTag = options.limitPerTag ?? 1;
  const podcastTag = tags.find(
    (tag) =>
      tag.slug.toLowerCase().includes("podcast") ||
      tag.name.toLowerCase().includes("پادکست"),
  );

  const contentTags = tags.filter((tag) => tag.id !== podcastTag?.id);

  const latestQueries = useQueries({
    queries: contentTags.map((tag) => ({
      queryKey: ["blog", "latest-by-tag", tag.slug, limitPerTag] as const,
      enabled: enabled && Boolean(tag.slug),
      queryFn: async () => {
        const items = await fetchLatestForTag(tag.slug, limitPerTag);
        return { tag, posts: items, post: items[0] ?? null };
      },
      staleTime: 60_000,
    })),
  });

  const podcastQuery = useQuery({
    queryKey: ["blog", "podcast-feed", podcastTag?.slug ?? "none"] as const,
    enabled: enabled && Boolean(podcastTag?.slug),
    queryFn: async () => {
      if (!podcastTag?.slug) return [] as BlogPostItem[];
      return fetchLatestForTag(podcastTag.slug, options.podcastLimit ?? 8);
    },
    staleTime: 60_000,
  });

  const latestByTagSlug = new Map<string, BlogPostItem>();
  const postsByTagSlug = new Map<string, BlogPostItem[]>();
  for (const query of latestQueries) {
    const data = query.data;
    if (!data) continue;
    postsByTagSlug.set(data.tag.slug, data.posts);
    if (data.post) latestByTagSlug.set(data.tag.slug, data.post);
  }

  const isLoading =
    enabled &&
    (latestQueries.some((query) => query.isLoading) || podcastQuery.isLoading);

  return {
    latestByTagSlug,
    postsByTagSlug,
    podcastPosts: podcastQuery.data ?? [],
    podcastTag,
    isLoading,
  };
};

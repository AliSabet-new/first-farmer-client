import { useQuery } from "@tanstack/react-query";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";
import type { ListingVideo } from "@/features/video/api/video.types";

/** Uploaded story media is served from `/public` on the current site. */
export const storyMediaUrl = (value?: string | null) => {
  if (!value?.trim()) return null;
  const trimmed = value.trim();
  if (trimmed.startsWith("/public/")) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  try {
    const url = new URL(trimmed);
    if (url.pathname.startsWith("/public/")) return `${url.pathname}${url.search}`;
  } catch {
    return trimmed;
  }
  return trimmed;
};

export type LandingStoryLink = {
  kind: "SUPPLIER" | "PROFILE" | "SERVICE" | "PRODUCT" | "AD";
  href: string;
  title: string;
  label: string;
  imageUrl: string | null;
  subtitle: string | null;
};

type LandingStoryClipExtras = {
  caption?: string | null;
  links?: LandingStoryLink[];
};

export type LandingStoryVideoClip = LandingStoryClipExtras & {
  kind: "video";
  publicId: string;
  title: string | null;
  status: ListingVideo["status"];
  playerUrl: string | null;
  hlsUrl: string | null;
  mp4Url?: string | null;
  thumbnailUrl: string | null;
  durationSec: number | null;
};

export type LandingStoryImageClip = LandingStoryClipExtras & {
  kind: "image";
  imageUrl: string;
  durationSec: number;
};

export type LandingStoryClip = LandingStoryVideoClip | LandingStoryImageClip;

export type LandingVideoStory = {
  id: string;
  title: string;
  linkUrl?: string | null;
  clips: LandingStoryClip[];
};

type LandingStoriesResponse = {
  status: string;
  data?: { items?: LandingVideoStory[] };
};

export const useLandingVideoStories = () => {
  return useQuery({
    queryKey: ["landing", "video-stories"],
    queryFn: async () => {
      if (!API_URL) return [] as LandingVideoStory[];
      const response = await apiRequest<undefined, LandingStoriesResponse>(
        `${API_URL}/landing/stories`,
        "GET",
      );
      return (response.data?.items ?? []).map((item) => {
        if (item.clips?.length) return item;
        const legacy = item as LandingVideoStory & { videos?: ListingVideo[] };
        return {
          ...item,
          clips: (legacy.videos ?? []).map(
            (video): LandingStoryClip => ({
              kind: "video",
              publicId: video.publicId,
              title: video.title,
              status: video.status,
              playerUrl: video.playerUrl,
              hlsUrl: video.hlsUrl,
              mp4Url: video.mp4Url,
              thumbnailUrl: video.thumbnailUrl,
              durationSec: video.durationSec,
            }),
          ),
        };
      });
    },
    staleTime: 30_000,
  });
};

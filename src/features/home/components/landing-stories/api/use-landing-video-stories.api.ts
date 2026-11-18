import { useQuery } from "@tanstack/react-query";

import { landingGet, withLandingCache } from "@/features/home/landing-query";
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
  /** Present on bootstrap list payload before full clips load. */
  coverUrl?: string | null;
  clips: LandingStoryClip[];
};

/** Slim ring payload from `/landing/bootstrap` (no playable clips). */
export type LandingStoryListItem = {
  id: string;
  title: string;
  linkUrl?: string | null;
  coverUrl: string;
};

type LandingStoriesResponse = {
  status: string;
  data?: { items?: LandingVideoStory[] };
};

export const storyHasPlayableClips = (item: LandingVideoStory) =>
  item.clips.some((clip) => {
    if (clip.kind === "image") return Boolean(clip.imageUrl?.trim());
    return Boolean(clip.mp4Url || clip.hlsUrl || clip.playerUrl);
  });

export const toPlaceholderVideoStories = (
  items: LandingStoryListItem[] | undefined,
): LandingVideoStory[] | undefined => {
  if (!items?.length) return undefined;
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    linkUrl: item.linkUrl ?? null,
    coverUrl: item.coverUrl,
    clips: [],
  }));
};

export const normalizeLandingVideoStories = (
  items: LandingVideoStory[] | undefined,
): LandingVideoStory[] =>
  (items ?? []).map((item) => {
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

export const fetchLandingVideoStories = async () => {
  const response = await landingGet<LandingStoriesResponse>("/landing/stories");
  return normalizeLandingVideoStories(response?.data?.items);
};

export const useLandingVideoStories = (
  listPlaceholder?: LandingStoryListItem[],
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: ["landing", "video-stories"],
    queryFn: fetchLandingVideoStories,
    ...withLandingCache(),
    placeholderData: toPlaceholderVideoStories(listPlaceholder),
    enabled: options?.enabled ?? true,
  });
};

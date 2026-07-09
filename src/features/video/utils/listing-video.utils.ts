import type { ProductDetailMedia } from "@/features/products/api/product-detail.types";
import type { ListingVideo } from "@/features/video/api/video.types";

const HLS_PATTERN = /\.m3u8(\?|$)/i;
const DIRECT_VIDEO_PATTERN = /\.(mp4|webm|ogg|mov)(\?|$)/i;

export const isHlsPlaybackUrl = (url?: string | null) => Boolean(url && HLS_PATTERN.test(url));

export const isDirectVideoPlaybackUrl = (url?: string | null) =>
  Boolean(url && DIRECT_VIDEO_PATTERN.test(url));

/** Arvan `player_url` is usually an embed page, not a media file. */
export const isEmbedPlayerUrl = (url?: string | null) =>
  Boolean(url && !isHlsPlaybackUrl(url) && !isDirectVideoPlaybackUrl(url));

/** Best URL for native `<video>` or hls.js — never the Arvan embed page. */
export const resolveListingStreamUrl = (video?: ListingVideo | null) => {
  if (!video) return null;

  const candidates = [video.mp4Url, video.hlsUrl].filter(Boolean) as string[];
  const direct = candidates.find((url) => isDirectVideoPlaybackUrl(url));
  if (direct) return direct;

  const hls = candidates.find((url) => isHlsPlaybackUrl(url));
  if (hls) return hls;

  return candidates[0] ?? null;
};

export const resolveListingEmbedUrl = (video?: ListingVideo | null) => {
  if (!video?.playerUrl || !isEmbedPlayerUrl(video.playerUrl)) return null;
  return video.playerUrl;
};

/** @deprecated Prefer `resolveListingStreamUrl` + `ListingVideoPlayer`. */
export const resolveListingPlaybackUrl = (video?: ListingVideo | null) =>
  resolveListingStreamUrl(video) ?? resolveListingEmbedUrl(video);

export const hasLinkedListingVideo = (video?: ListingVideo | null) => Boolean(video?.publicId);

export const toListingVideo = (
  video: Pick<ListingVideo, "publicId"> & Partial<Omit<ListingVideo, "publicId">>,
): ListingVideo => ({
  publicId: video.publicId,
  title: video.title ?? null,
  status: video.status ?? "ready",
  playerUrl: video.playerUrl ?? null,
  hlsUrl: video.hlsUrl ?? null,
  mp4Url: video.mp4Url ?? null,
  thumbnailUrl: video.thumbnailUrl ?? null,
  durationSec: video.durationSec ?? null,
});

export const mapListingVideoToDetailMedia = (
  video?: ListingVideo | null,
): ProductDetailMedia | null => {
  if (!video?.publicId) return null;

  const previewUrl =
    video.thumbnailUrl ?? resolveListingStreamUrl(video) ?? resolveListingEmbedUrl(video);
  if (!previewUrl) return null;

  return {
    id: 0,
    url: previewUrl,
    mediaKind: "VIDEO",
    sortOrder: -1,
    publicId: video.publicId,
    status: video.status,
    thumbnailUrl: video.thumbnailUrl,
    playerUrl: video.playerUrl,
    hlsUrl: video.hlsUrl,
    mp4Url: video.mp4Url,
    title: video.title,
  };
};

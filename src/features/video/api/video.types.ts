export type VideoStatus = "pending_upload" | "uploading" | "converting" | "ready" | "failed";

/** Arvan VOD channel bucket passed when starting an upload. */
export type VideoUploadChannel = "general" | "advertisement" | "products";

export type ListingVideo = {
  publicId: string;
  title: string | null;
  description?: string | null;
  status: VideoStatus;
  playerUrl: string | null;
  hlsUrl: string | null;
  mp4Url?: string | null;
  thumbnailUrl: string | null;
  durationSec: number | null;
  publishedAt?: string | null;
  viewCount?: number;
  tags?: { id: number; name: string; slug: string }[];
};

export type FeedVideoItem = ListingVideo & {
  entityType: "NONE" | "CLASSIFIED" | "OWNER_PRODUCT";
  entityId: number | null;
  createdAt: string;
};

export type VideosFeedResponse = {
  status: "success" | "error";
  message: string;
  data?: {
    data: FeedVideoItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
    };
  };
};

export type InitVideoUploadResponse = {
  status: "success" | "error";
  message: string;
  data?: {
    publicId: string;
    uploadToken: string;
    chunkSize: number;
  };
};

export type VideoStatusResponse = {
  status: "success" | "error";
  message: string;
  data?: ListingVideo;
};

export const VIDEO_WS_EVENTS = {
  READY: "video:ready",
  FAILED: "video:failed",
} as const;

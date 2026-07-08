export type VideoStatus = "pending_upload" | "uploading" | "converting" | "ready" | "failed";

export type ListingVideo = {
  publicId: string;
  title: string | null;
  status: VideoStatus;
  playerUrl: string | null;
  hlsUrl: string | null;
  thumbnailUrl: string | null;
  durationSec: number | null;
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

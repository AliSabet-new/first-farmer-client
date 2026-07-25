"use client";

import { useCallback, useEffect } from "react";
import {
  parseAsInteger,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";

type UseGalleryUrlSyncOptions = {
  photoCount: number;
  hasVideo: boolean;
};

const galleryParsers = {
  gallery: parseAsStringLiteral(["open"] as const),
  image: parseAsInteger,
  video: parseAsStringLiteral(["open"] as const),
};

/**
 * Photo/video gallery open state synced to the URL via nuqs
 * (?gallery=open&image=N or ?gallery=open&video=open).
 */
export const useGalleryUrlSync = ({ photoCount, hasVideo }: UseGalleryUrlSyncOptions) => {
  const [params, setParams] = useQueryStates(galleryParsers, {
    history: "replace",
  });

  const isValidPhotoIndex = useCallback(
    (index: number) => !Number.isNaN(index) && index >= 0 && index < photoCount,
    [photoCount],
  );

  const galleryOpen = params.gallery === "open";
  const videoOpen = galleryOpen && params.video === "open" && hasVideo;
  const visiblePhotoIndex =
    galleryOpen && !videoOpen && params.image != null && isValidPhotoIndex(params.image)
      ? params.image
      : -1;

  // Clear invalid deep links
  useEffect(() => {
    if (!galleryOpen) return;

    if (params.video === "open" && !hasVideo) {
      void setParams({ gallery: null, image: null, video: null }, { history: "replace" });
      return;
    }

    if (params.video !== "open" && params.image != null && !isValidPhotoIndex(params.image)) {
      void setParams({ gallery: null, image: null, video: null }, { history: "replace" });
    }
  }, [galleryOpen, hasVideo, isValidPhotoIndex, params.image, params.video, setParams]);

  const openPhoto = useCallback(
    (photoIndex: number) => {
      if (!isValidPhotoIndex(photoIndex)) return;
      void setParams(
        { gallery: "open", image: photoIndex, video: null },
        { history: "push" },
      );
    },
    [isValidPhotoIndex, setParams],
  );

  const openVideo = useCallback(() => {
    if (!hasVideo) return;
    void setParams(
      { gallery: "open", video: "open", image: null },
      { history: "push" },
    );
  }, [hasVideo, setParams]);

  const onPhotoIndexChange = useCallback(
    (photoIndex: number) => {
      if (!isValidPhotoIndex(photoIndex)) return;
      void setParams(
        { gallery: "open", image: photoIndex, video: null },
        { history: "replace" },
      );
    },
    [isValidPhotoIndex, setParams],
  );

  const closeGallery = useCallback(() => {
    if (visiblePhotoIndex !== -1 || videoOpen) {
      window.history.back();
      return;
    }
    void setParams({ gallery: null, image: null, video: null }, { history: "replace" });
  }, [setParams, videoOpen, visiblePhotoIndex]);

  const closePhoto = closeGallery;

  const closeVideo = useCallback(() => {
    if (videoOpen) {
      window.history.back();
      return;
    }
    void setParams({ gallery: null, image: null, video: null }, { history: "replace" });
  }, [setParams, videoOpen]);

  return {
    visiblePhotoIndex,
    videoOpen,
    openPhoto,
    openVideo,
    onPhotoIndexChange,
    closePhoto,
    closeVideo,
    closeGallery,
  };
};

"use client";

import { useCallback, useEffect } from "react";
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs";

type UseGalleryUrlSyncOptions = {
  photoCount: number;
};

const galleryParsers = {
  gallery: parseAsStringLiteral(["open"] as const),
  image: parseAsInteger,
};

/**
 * Photo lightbox open state synced to the URL via nuqs (?gallery=open&image=N).
 * Video playback is intentionally local-only and not reflected in the URL.
 */
export const useGalleryUrlSync = ({ photoCount }: UseGalleryUrlSyncOptions) => {
  const [params, setParams] = useQueryStates(galleryParsers, {
    history: "replace",
  });

  const isValidPhotoIndex = useCallback(
    (index: number) => !Number.isNaN(index) && index >= 0 && index < photoCount,
    [photoCount],
  );

  const galleryOpen = params.gallery === "open";
  const visiblePhotoIndex =
    galleryOpen && params.image != null && isValidPhotoIndex(params.image) ? params.image : -1;

  // Clear invalid deep links
  useEffect(() => {
    if (!galleryOpen) return;
    if (params.image != null && !isValidPhotoIndex(params.image)) {
      void setParams({ gallery: null, image: null }, { history: "replace" });
    }
  }, [galleryOpen, isValidPhotoIndex, params.image, setParams]);

  const openPhoto = useCallback(
    (photoIndex: number) => {
      if (!isValidPhotoIndex(photoIndex)) return;
      void setParams({ gallery: "open", image: photoIndex }, { history: "push" });
    },
    [isValidPhotoIndex, setParams],
  );

  const onPhotoIndexChange = useCallback(
    (photoIndex: number) => {
      if (!isValidPhotoIndex(photoIndex)) return;
      void setParams({ gallery: "open", image: photoIndex }, { history: "replace" });
    },
    [isValidPhotoIndex, setParams],
  );

  const closePhoto = useCallback(() => {
    if (visiblePhotoIndex !== -1) {
      window.history.back();
      return;
    }
    void setParams({ gallery: null, image: null }, { history: "replace" });
  }, [setParams, visiblePhotoIndex]);

  return {
    visiblePhotoIndex,
    openPhoto,
    onPhotoIndexChange,
    closePhoto,
  };
};

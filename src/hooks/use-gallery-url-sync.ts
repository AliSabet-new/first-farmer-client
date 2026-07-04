"use client";

import { useCallback, useEffect, useState } from "react";

function getCurrentUrl() {
  return new URL(window.location.href);
}

function clearGalleryParams(url: URL) {
  url.searchParams.delete("gallery");
  url.searchParams.delete("image");
  url.searchParams.delete("video");
}

function setPhotoGalleryQuery(photoIndex: number) {
  const url = getCurrentUrl();
  url.searchParams.set("gallery", "open");
  url.searchParams.set("image", String(photoIndex));
  url.searchParams.delete("video");
  window.history.pushState({ gallery: "open", image: photoIndex }, "", url.toString());
}

function setVideoGalleryQuery() {
  const url = getCurrentUrl();
  url.searchParams.set("gallery", "open");
  url.searchParams.set("video", "open");
  url.searchParams.delete("image");
  window.history.pushState({ gallery: "open", video: "open" }, "", url.toString());
}

function removeGalleryQuery() {
  const url = getCurrentUrl();
  clearGalleryParams(url);
  window.history.replaceState({}, "", url.toString());
}

function replacePhotoGalleryQuery(photoIndex: number) {
  const url = getCurrentUrl();
  url.searchParams.set("gallery", "open");
  url.searchParams.set("image", String(photoIndex));
  url.searchParams.delete("video");
  window.history.replaceState({ gallery: "open", image: photoIndex }, "", url.toString());
}

type UseGalleryUrlSyncOptions = {
  photoCount: number;
  hasVideo: boolean;
};

export const useGalleryUrlSync = ({ photoCount, hasVideo }: UseGalleryUrlSyncOptions) => {
  const [visiblePhotoIndex, setVisiblePhotoIndex] = useState(-1);
  const [videoOpen, setVideoOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const isValidPhotoIndex = useCallback(
    (index: number) => !Number.isNaN(index) && index >= 0 && index < photoCount,
    [photoCount],
  );

  const readUrlState = useCallback(() => {
    const url = getCurrentUrl();
    if (url.searchParams.get("gallery") !== "open") {
      return { photoIndex: -1, video: false };
    }

    if (url.searchParams.get("video") === "open") {
      return { photoIndex: -1, video: hasVideo };
    }

    const photoIndex = Number(url.searchParams.get("image"));
    if (isValidPhotoIndex(photoIndex)) {
      return { photoIndex, video: false };
    }

    return { photoIndex: -1, video: false, invalid: true as const };
  }, [hasVideo, isValidPhotoIndex]);

  const applyUrlState = useCallback(
    (state: ReturnType<typeof readUrlState>) => {
      if ("invalid" in state && state.invalid) {
        removeGalleryQuery();
        setVisiblePhotoIndex(-1);
        setVideoOpen(false);
        return;
      }

      setVideoOpen(state.video);
      setVisiblePhotoIndex(state.video ? -1 : state.photoIndex);
    },
    [],
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    if (photoCount === 0 && !hasVideo) return;

    const state = readUrlState();
    if ("invalid" in state && state.invalid) {
      applyUrlState(state);
      return;
    }

    if (state.video && !hasVideo) {
      removeGalleryQuery();
      setVideoOpen(false);
      return;
    }

    applyUrlState(state);
  }, [applyUrlState, hasVideo, isMounted, photoCount, readUrlState]);

  useEffect(() => {
    const handlePopState = () => {
      const state = readUrlState();
      if ("invalid" in state && state.invalid) {
        applyUrlState({ photoIndex: -1, video: false, invalid: true });
        return;
      }

      if (getCurrentUrl().searchParams.get("gallery") !== "open") {
        setVisiblePhotoIndex(-1);
        setVideoOpen(false);
        return;
      }

      applyUrlState(state);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [applyUrlState, readUrlState]);

  const openPhoto = useCallback(
    (photoIndex: number) => {
      if (!isValidPhotoIndex(photoIndex)) return;
      setVideoOpen(false);
      setVisiblePhotoIndex(photoIndex);
      setPhotoGalleryQuery(photoIndex);
    },
    [isValidPhotoIndex],
  );

  const openVideo = useCallback(() => {
    if (!hasVideo) return;
    setVisiblePhotoIndex(-1);
    setVideoOpen(true);
    setVideoGalleryQuery();
  }, [hasVideo]);

  const onPhotoIndexChange = useCallback(
    (photoIndex: number) => {
      if (!isValidPhotoIndex(photoIndex)) return;
      setVideoOpen(false);
      setVisiblePhotoIndex(photoIndex);
      replacePhotoGalleryQuery(photoIndex);
    },
    [isValidPhotoIndex],
  );

  const closeGallery = useCallback(() => {
    if (visiblePhotoIndex !== -1 || videoOpen) {
      window.history.back();
      return;
    }
    setVisiblePhotoIndex(-1);
    setVideoOpen(false);
    removeGalleryQuery();
  }, [videoOpen, visiblePhotoIndex]);

  const closePhoto = closeGallery;

  const closeVideo = useCallback(() => {
    if (videoOpen) {
      window.history.back();
      return;
    }
    setVideoOpen(false);
    removeGalleryQuery();
  }, [videoOpen]);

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

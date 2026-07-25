"use client";

import { useCallback, useEffect } from "react";
import { parseAsInteger, useQueryState } from "nuqs";

/**
 * Full-screen chat image viewer synced to nuqs `?photo=<index>`
 * so the browser back button closes it and links are shareable.
 */
export const useChatImageViewer = (imageCount: number) => {
  const [photoParam, setPhotoParam] = useQueryState("photo", parseAsInteger);

  const isValid = useCallback(
    (value: number) => Number.isInteger(value) && value >= 0 && value < imageCount,
    [imageCount],
  );

  const index =
    photoParam != null && isValid(photoParam) ? photoParam : -1;

  useEffect(() => {
    if (photoParam == null) return;
    if (!isValid(photoParam)) {
      void setPhotoParam(null, { history: "replace" });
    }
  }, [isValid, photoParam, setPhotoParam]);

  const open = useCallback(
    (value: number) => {
      if (!isValid(value)) return;
      void setPhotoParam(value, { history: "push" });
    },
    [isValid, setPhotoParam],
  );

  const changeIndex = useCallback(
    (value: number) => {
      if (!isValid(value)) return;
      void setPhotoParam(value, { history: "replace" });
    },
    [isValid, setPhotoParam],
  );

  const close = useCallback(() => {
    if (index >= 0) {
      window.history.back();
      return;
    }
    void setPhotoParam(null, { history: "replace" });
  }, [index, setPhotoParam]);

  return { index, open, changeIndex, close, isOpen: index >= 0 };
};

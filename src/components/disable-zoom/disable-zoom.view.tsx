"use client";

import { useEffect } from "react";

/**
 * Blocks pinch / ctrl+wheel / keyboard zoom without touching normal scroll.
 */
export const DisableZoom = () => {
  useEffect(() => {
    const preventZoomGesture = (event: Event) => {
      event.preventDefault();
    };

    const preventCtrlWheelZoom = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
    };

    const preventKeyboardZoom = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key === "+" || event.key === "-" || event.key === "=" || event.key === "0") {
        event.preventDefault();
      }
    };

    // iOS Safari pinch-zoom gestures only (not scroll)
    document.addEventListener("gesturestart", preventZoomGesture, { passive: false });
    document.addEventListener("gesturechange", preventZoomGesture, { passive: false });
    document.addEventListener("gestureend", preventZoomGesture, { passive: false });
    document.addEventListener("wheel", preventCtrlWheelZoom, { passive: false });
    document.addEventListener("keydown", preventKeyboardZoom);

    return () => {
      document.removeEventListener("gesturestart", preventZoomGesture);
      document.removeEventListener("gesturechange", preventZoomGesture);
      document.removeEventListener("gestureend", preventZoomGesture);
      document.removeEventListener("wheel", preventCtrlWheelZoom);
      document.removeEventListener("keydown", preventKeyboardZoom);
    };
  }, []);

  return null;
};

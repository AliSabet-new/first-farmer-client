"use client";

import { useEffect, useState } from "react";

import {
  TRUST_SEALS_DESKTOP_MQ,
  captureAppShellHint,
  shouldShowDesktopTrustSeals,
} from "@/lib/app-shell";

/** True only after mount when viewport is desktop and surface is not PWA/TWA. */
export function useShowDesktopTrustSeals() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    captureAppShellHint();

    const sync = () => setShow(shouldShowDesktopTrustSeals());
    sync();

    const desktopMq = window.matchMedia(TRUST_SEALS_DESKTOP_MQ);
    const standaloneMq = window.matchMedia("(display-mode: standalone)");
    const fullscreenMq = window.matchMedia("(display-mode: fullscreen)");

    desktopMq.addEventListener("change", sync);
    standaloneMq.addEventListener("change", sync);
    fullscreenMq.addEventListener("change", sync);
    window.addEventListener("resize", sync);

    return () => {
      desktopMq.removeEventListener("change", sync);
      standaloneMq.removeEventListener("change", sync);
      fullscreenMq.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return show;
}

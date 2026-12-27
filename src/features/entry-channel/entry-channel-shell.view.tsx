"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { captureEntryChannel } from "@/lib/entry-channel";

let appPermissionsRequested = false;

const enableAppUserPermissions = () => {
  if (appPermissionsRequested || typeof navigator === "undefined") return;
  appPermissionsRequested = true;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      () => undefined,
      () => undefined,
      { enableHighAccuracy: false, timeout: 8_000, maximumAge: 60_000 },
    );
  }
};

export const EntryChannelShell = () => {
  const pathname = usePathname();

  useEffect(() => {
    const channel = captureEntryChannel(pathname);
    if (channel === "app") enableAppUserPermissions();
  }, [pathname]);

  return null;
};

"use client";

import { useMemo } from "react";

import { ShortcutItem } from "@/features/home/components/landing-shortcut/components/shortcut-item";
import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";
import { useLandingServices } from "@/features/home/components/landing-services/api/use-landing-services.api";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

const mergeShortcuts = (
  services: LandingShortcutItem[],
  media: LandingShortcutItem[],
): LandingShortcutItem[] => {
  const seen = new Set<string>();
  const merged: LandingShortcutItem[] = [];

  for (const item of [...services, ...media]) {
    const key = item.href.trim() || item.id;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  return merged;
};

export const LandingServices = () => {
  const servicesQuery = useLandingServices();
  const mediaQuery = useLandingMedia();

  const items = useMemo(
    () =>
      mergeShortcuts(servicesQuery.data?.items ?? [], mediaQuery.data?.items ?? []),
    [servicesQuery.data?.items, mediaQuery.data?.items],
  );

  if (items.length === 0) {
    return null;
  }

  const isLoadingCounts = servicesQuery.isLoading;

  return (
    <section aria-label="دسترسی سریع" className="mx-auto w-full max-w-md">
      <div className="grid grid-cols-4 justify-items-center gap-x-2 gap-y-3.5 px-4 py-3.5 my-3">
        {items.map((item) => (
          <ShortcutItem
            key={item.id}
            item={item}
            showCount={item.count != null}
            isLoadingCount={isLoadingCounts && item.count != null}
          />
        ))}
      </div>
    </section>
  );
};

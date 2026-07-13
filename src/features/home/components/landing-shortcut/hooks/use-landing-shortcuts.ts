"use client";

import { useMemo } from "react";

import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";
import { useLandingServices } from "@/features/home/components/landing-services/api/use-landing-services.api";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

const STORY_COUNT = 3;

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

export const useLandingShortcuts = () => {
  const servicesQuery = useLandingServices();
  const mediaQuery = useLandingMedia();

  const items = useMemo(
    () =>
      mergeShortcuts(servicesQuery.data?.items ?? [], mediaQuery.data?.items ?? []),
    [servicesQuery.data?.items, mediaQuery.data?.items],
  );

  const storyItems = useMemo(() => items.slice(0, STORY_COUNT), [items]);
  const gridItems = useMemo(() => items.slice(STORY_COUNT), [items]);

  return {
    items,
    storyItems,
    gridItems,
    isLoadingCounts: servicesQuery.isLoading,
    isLoading: servicesQuery.isLoading || mediaQuery.isLoading,
  };
};

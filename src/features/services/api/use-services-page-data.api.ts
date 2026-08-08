"use client";

import { useMemo } from "react";

import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";
import { useLandingServices } from "@/features/home/components/landing-services/api/use-landing-services.api";
import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";
import { isComingSoonService } from "@/features/services/services.config";

const FEATURED_COUNT = 3;

const normalizeServiceItemTitle = (item: LandingShortcutItem): LandingShortcutItem => {
  if (
    item.href === "/blog" ||
    item.id === "articles" ||
    item.id === "magazine" ||
    item.id === "news"
  ) {
    return { ...item, title: "مجله" };
  }

  return item;
};

const mergeServiceItems = (
  ...groups: LandingShortcutItem[][]
): LandingShortcutItem[] => {
  const seen = new Set<string>();
  const merged: LandingShortcutItem[] = [];

  for (const group of groups) {
    for (const item of group) {
      const key = item.href.trim() || item.id;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
  }

  return merged;
};

const applyDisabledFlags = (items: LandingShortcutItem[]) =>
  items.map((item) =>
    isComingSoonService(item.href) || item.disable
      ? { ...item, disable: true, badgeLabel: item.badgeLabel ?? "به‌زودی" }
      : item,
  );

export const useServicesPageData = () => {
  const servicesQuery = useLandingServices();
  const mediaQuery = useLandingMedia();

  const featuredItems = useMemo(
    () =>
      applyDisabledFlags(
        mergeServiceItems(
          servicesQuery.data?.items ?? [],
          mediaQuery.data?.items ?? [],
        ).map(normalizeServiceItemTitle),
      ).slice(0, FEATURED_COUNT),
    [servicesQuery.data?.items, mediaQuery.data?.items],
  );

  const otherItems = useMemo(() => resolveLandingServiceItems(), []);

  return {
    featuredItems,
    otherItems,
    isFeaturedLoading: servicesQuery.isLoading || mediaQuery.isLoading,
    isFeaturedError: servicesQuery.isError || mediaQuery.isError,
  };
};

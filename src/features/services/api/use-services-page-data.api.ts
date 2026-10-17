"use client";

import { useMemo } from "react";

import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

const pick = (items: LandingShortcutItem[], ids: string[]) =>
  ids.flatMap((id) => {
    const item = items.find((entry) => entry.id === id);
    return item ? [item] : [];
  });

const FEATURED_IDS = [
  "apply-supplier",
  "product-suppliers",
  "inputs-suppliers",
  "equipment-suppliers",
];

/** Featured tiles first, then the rest of the services grid. */
export const useServicesPageData = () =>
  useMemo(() => {
    const items = resolveLandingServiceItems();
    const featuredItems = pick(items, FEATURED_IDS);
    const featured = new Set(FEATURED_IDS);
    return {
      featuredItems,
      otherItems: items.filter((item) => !featured.has(item.id)),
      isFeaturedLoading: false,
    };
  }, []);

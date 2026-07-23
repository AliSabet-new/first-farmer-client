"use client";

import { useMemo } from "react";

import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";
import { useLandingServices } from "@/features/home/components/landing-services/api/use-landing-services.api";
import {
  LANDING_SECOND_SECTION_ITEMS,
  type LandingShortcutItem,
} from "@/features/home/components/landing-shortcut/types";
import { isComingSoonService } from "@/features/services/services.config";

const FEATURED_COUNT = 3;

const EQUIPMENT_HREFS = new Set(["/equipment/drone", "/equipment/combine"]);

const EQUIPMENT_SERVICE_ITEMS: LandingShortcutItem[] = [
  {
    id: "drone-service",
    title: "خدمات پهپاد",
    href: "/equipment/drone",
    iconKey: "equipmentDrone",
    description: "سم‌پاشی، پایش و نقشه‌برداری",
    badgeLabel: "به‌زودی",
    disable: true,
  },
  {
    id: "combine-service",
    title: "خدمات کمباین",
    href: "/equipment/combine",
    iconKey: "equipmentCombine",
    description: "برداشت و اجاره کمباین",
    badgeLabel: "به‌زودی",
    disable: true,
  },
];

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

/** Keep پهپاد / کمباین immediately after تأمین‌کنندگان. */
const placeEquipmentNextToSuppliers = (items: LandingShortcutItem[]) => {
  const equipment: LandingShortcutItem[] = [];
  const rest: LandingShortcutItem[] = [];

  for (const item of items) {
    if (EQUIPMENT_HREFS.has(item.href)) {
      equipment.push(item);
    } else {
      rest.push(item);
    }
  }

  if (equipment.length === 0) return rest;

  const suppliersIdx = rest.findIndex(
    (item) => item.href === "/suppliers" || item.id === "suppliers",
  );
  if (suppliersIdx === -1) return [...rest, ...equipment];

  const next = [...rest];
  next.splice(suppliersIdx + 1, 0, ...equipment);
  return next;
};

export const useServicesPageData = () => {
  const servicesQuery = useLandingServices();
  const mediaQuery = useLandingMedia();

  const items = useMemo(
    () =>
      placeEquipmentNextToSuppliers(
        applyDisabledFlags(
          mergeServiceItems(
            servicesQuery.data?.items ?? [],
            mediaQuery.data?.items ?? [],
            LANDING_SECOND_SECTION_ITEMS,
            EQUIPMENT_SERVICE_ITEMS,
          ),
        ),
      ),
    [servicesQuery.data?.items, mediaQuery.data?.items],
  );

  const featuredItems = useMemo(() => items.slice(0, FEATURED_COUNT), [items]);
  const otherItems = useMemo(() => items.slice(FEATURED_COUNT), [items]);

  return {
    items,
    featuredItems,
    otherItems,
    isLoading: servicesQuery.isLoading || mediaQuery.isLoading,
    isError: servicesQuery.isError || mediaQuery.isError,
  };
};

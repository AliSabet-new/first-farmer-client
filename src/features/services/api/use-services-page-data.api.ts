"use client";

import { useMemo } from "react";

import { resolveLandingServiceItems } from "@/features/home/components/landing-shortcut/landing-services-items";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

const pick = (items: LandingShortcutItem[], ids: string[]) =>
  ids.flatMap((id) => {
    const item = items.find((entry) => entry.id === id);
    return item ? [item] : [];
  });

/** Tasks this page is for. Discovery links stay on the home page. */
export const useServicesPageData = () =>
  useMemo(() => {
    const items = resolveLandingServiceItems();
    return {
      buy: pick(items, ["product-suppliers", "inputs-suppliers", "equipment-suppliers"]),
      join: pick(items, ["apply-supplier", "apply-service-provider"]),
      field: pick(items, ["service-drone", "service-combine", "service-lab"]),
    };
  }, []);

"use client";

import { useMemo } from "react";

import { useLandingMedia } from "@/features/home/components/landing-media/api/use-landing-media.api";
import { useLandingServices } from "@/features/home/components/landing-services/api/use-landing-services.api";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";

export const useServicesPageData = () => {
  const servicesQuery = useLandingServices();
  const mediaQuery = useLandingMedia();

  const items = useMemo(() => {
    const serviceItems = servicesQuery.data?.items ?? [];
    const mediaItems = mediaQuery.data?.items ?? [];
    return [...serviceItems, ...mediaItems] as LandingShortcutItem[];
  }, [servicesQuery.data?.items, mediaQuery.data?.items]);

  return {
    items,
    isLoading: servicesQuery.isLoading || mediaQuery.isLoading,
    isError: servicesQuery.isError || mediaQuery.isError,
  };
};

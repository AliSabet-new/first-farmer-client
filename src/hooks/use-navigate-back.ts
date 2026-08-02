"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { navigateInAppBack } from "@/lib/navigation-history";

/**
 * Header back — walks the tracked in-app navigation stack.
 * `fallbackHref` is used only when there is no previous step.
 */
export const useNavigateBack = (fallbackHref: string) => {
  const router = useRouter();

  return useCallback(() => {
    navigateInAppBack(router, fallbackHref);
  }, [router, fallbackHref]);
};

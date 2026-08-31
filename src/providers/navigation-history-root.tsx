"use client";

import { Suspense } from "react";

import { DisableZoom } from "@/components/disable-zoom/disable-zoom.view";
import { NavigationHistoryProvider } from "@/providers/navigation-history-provider";

/** Suspense boundary required for useSearchParams in the tracker. */
export const NavigationHistoryRoot = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <Suspense fallback={children}>
    <DisableZoom />
    <NavigationHistoryProvider>{children}</NavigationHistoryProvider>
  </Suspense>
);

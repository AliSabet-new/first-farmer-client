"use client";

import { Suspense } from "react";

import { DisableZoom } from "@/components/disable-zoom/disable-zoom.view";
import { ChunkLoadRecovery } from "@/providers/chunk-load-recovery";
import { NavigationHistoryProvider } from "@/providers/navigation-history-provider";

/** Suspense boundary required for useSearchParams in the tracker. */
export const NavigationHistoryRoot = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <Suspense fallback={children}>
    <DisableZoom />
    <ChunkLoadRecovery />
    <NavigationHistoryProvider>{children}</NavigationHistoryProvider>
  </Suspense>
);

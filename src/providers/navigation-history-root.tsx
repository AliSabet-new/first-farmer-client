"use client";

import { Suspense } from "react";

import { DisableZoom } from "@/components/disable-zoom/disable-zoom.view";
import { ChunkLoadRecovery } from "@/providers/chunk-load-recovery";
import { NavigationHistoryProvider } from "@/providers/navigation-history-provider";
import { NavigationStallRecovery } from "@/providers/navigation-stall-recovery";

/** Suspense boundary required for useSearchParams in the tracker. */
export const NavigationHistoryRoot = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <Suspense fallback={children}>
    <DisableZoom />
    <ChunkLoadRecovery />
    <NavigationStallRecovery />
    <NavigationHistoryProvider>{children}</NavigationHistoryProvider>
  </Suspense>
);

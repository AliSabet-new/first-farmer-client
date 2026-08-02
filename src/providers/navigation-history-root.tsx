"use client";

import { Suspense } from "react";

import { NavigationHistoryProvider } from "@/providers/navigation-history-provider";

/** Suspense boundary required for useSearchParams in the tracker. */
export const NavigationHistoryRoot = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <Suspense fallback={children}>
    <NavigationHistoryProvider>{children}</NavigationHistoryProvider>
  </Suspense>
);

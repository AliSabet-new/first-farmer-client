"use client";

import { useEffect, useState } from "react";

import { shouldPrefetchRoutes } from "@/lib/network-connection";

/** Prefer prefetch on fast nets; disable on Save-Data / 2G. */
export const useRoutePrefetch = (defaultValue = true) => {
  const [prefetch, setPrefetch] = useState(defaultValue);

  useEffect(() => {
    setPrefetch(shouldPrefetchRoutes());
  }, []);

  return prefetch;
};

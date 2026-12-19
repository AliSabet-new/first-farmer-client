"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { LandingHomeSkeleton } from "@/features/home/components/landing-home-skeleton";
import {
  readAllLandingQueryCache,
  writeLandingQueryCache,
} from "@/lib/idb/landing-query-cache";

/**
 * Restores landing query data from IndexedDB before paint, then keeps the
 * store in sync. Cache is infinite: records stay until a later successful
 * fetch replaces that key.
 */
export const LandingIdbCacheProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    queryClient.setQueryDefaults(["landing"], {
      gcTime: Infinity,
      refetchOnMount: "always",
      refetchOnWindowFocus: false,
    });

    const restore = async () => {
      try {
        const entries = await readAllLandingQueryCache();
        if (cancelled) return;

        for (const entry of entries) {
          if (entry.data === undefined) continue;
          // updatedAt 0 → treat as stale so the next fetch can replace it.
          queryClient.setQueryData(entry.queryKey, entry.data, { updatedAt: 0 });
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    };

    void restore();

    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  useEffect(() => {
    if (!ready) return;

    const cache = queryClient.getQueryCache();

    const persistIfLandingSuccess = (query: {
      queryKey: readonly unknown[];
      state: { status: string; data: unknown };
    }) => {
      if (query.queryKey[0] !== "landing") return;
      if (query.state.status !== "success") return;
      if (query.state.data === undefined) return;
      void writeLandingQueryCache(query.queryKey, query.state.data);
    };

    for (const query of cache.getAll()) {
      persistIfLandingSuccess(query);
    }

    return cache.subscribe((event) => {
      if (event.type !== "updated" && event.type !== "added") return;
      persistIfLandingSuccess(event.query);
    });
  }, [queryClient, ready]);

  if (!ready) {
    return <LandingHomeSkeleton />;
  }

  return children;
};

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";

import {
  DURABLE_PUBLIC_QUERY_DEFAULTS,
  isDurablePublicQueryKey,
} from "@/lib/idb/durable-public-query-key";
import {
  readAllDurableQueryCache,
  readDurableQueryCache,
  writeDurableQueryCache,
} from "@/lib/idb/durable-query-cache";

const DurableQueryCacheReadyContext = createContext(true);

export const useDurableQueryCacheReady = () =>
  useContext(DurableQueryCacheReadyContext);

export const isWaitingForDurableQueryCache = (
  hasData: boolean,
  isLoading: boolean,
  cacheReady: boolean,
) => isLoading || (!hasData && !cacheReady);

/**
 * Keep the first client paint identical to SSR (no IndexedDB yet), then
 * allow cached detail data to render.
 */
export const useDurableDetailLoading = (
  hasData: boolean,
  isLoading: boolean,
) => {
  const cacheReady = useDurableQueryCacheReady();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return true;
  return isWaitingForDurableQueryCache(hasData, isLoading, cacheReady);
};

const QUERY_DEFAULT_PREFIXES: unknown[][] = [
  ["ad-detail"],
  ["product-detail"],
  ["similar-ads"],
  ["similar-products"],
  ["categories"],
  ["owner-products"],
  ["classified-listings"],
  ["product-supply/listings"],
  ["inputs-supply/listings"],
  ["equipment-supply/listings"],
  ["blog", "post"],
  ["blog", "podcast-group"],
  ["blog", "recommended"],
  ["supplier-listings", "detail"],
  ["business", "PRODUCT"],
  ["business", "INPUTS"],
  ["business", "EQUIPMENT"],
  ["business", "products"],
  ["business", "equipment"],
  ["business", "reviews"],
  ["business", "supplier-products"],
  ["service-providers", "detail"],
  ["service-providers", "detail-id"],
  ["equipment", "detail"],
  ["users", "public"],
  ["locations", "provinces"],
  ["locations", "cities"],
];

/**
 * Restores public detail query data from IndexedDB, then keeps the store in
 * sync. Cache is infinite: records stay until a later successful fetch
 * replaces that key. Failed fetches never overwrite stored data.
 */
export const DurableQueryCacheProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    for (const prefix of QUERY_DEFAULT_PREFIXES) {
      queryClient.setQueryDefaults(prefix, DURABLE_PUBLIC_QUERY_DEFAULTS);
    }

    const restoreEntry = (queryKey: unknown[], data: unknown) => {
      if (data === undefined || data === null) return;
      if (queryClient.getQueryData(queryKey) !== undefined) return;
      queryClient.setQueryData(queryKey, data, { updatedAt: 0 });
    };

    const restore = async () => {
      try {
        const entries = await readAllDurableQueryCache();
        if (cancelled) return;

        for (const entry of entries) {
          restoreEntry(entry.queryKey, entry.data);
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

    const persistIfDurableSuccess = (query: {
      queryKey: readonly unknown[];
      state: { status: string; data: unknown };
    }) => {
      if (!isDurablePublicQueryKey(query.queryKey)) return;
      if (query.state.status !== "success") return;
      if (query.state.data === undefined || query.state.data === null) return;
      void writeDurableQueryCache(query.queryKey, query.state.data);
    };

    const restoreMissingDurableQuery = (query: {
      queryKey: readonly unknown[];
      state: { data: unknown };
    }) => {
      if (!isDurablePublicQueryKey(query.queryKey)) return;
      if (query.state.data !== undefined) return;

      void readDurableQueryCache(query.queryKey).then((entry) => {
        if (!entry || entry.data === undefined || entry.data === null) return;
        if (queryClient.getQueryData(query.queryKey) !== undefined) return;
        queryClient.setQueryData(query.queryKey, entry.data, { updatedAt: 0 });
      });
    };

    for (const query of cache.getAll()) {
      persistIfDurableSuccess(query);
    }

    return cache.subscribe((event) => {
      if (event.type === "added") {
        restoreMissingDurableQuery(event.query);
      }
      if (event.type !== "updated" && event.type !== "added") return;
      persistIfDurableSuccess(event.query);
    });
  }, [queryClient, ready]);

  return (
    <DurableQueryCacheReadyContext.Provider value={ready}>
      {children}
    </DurableQueryCacheReadyContext.Provider>
  );
};

"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import {
  getNavigationEntry,
  recordNavigationEntry,
  syncNavigationStackToEntry,
} from "@/lib/navigation-history";

/**
 * Tracks every in-app route change into a localStorage stack so header back
 * can walk the real path the user took (without history.back / push loops).
 */
export const NavigationHistoryProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const search = searchParams?.toString();
    const entry = getNavigationEntry(
      pathname,
      search ? `?${search}` : "",
    );
    recordNavigationEntry(entry);
  }, [pathname, searchParams]);

  useEffect(() => {
    const onPopState = () => {
      syncNavigationStackToEntry(getNavigationEntry());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return children;
};

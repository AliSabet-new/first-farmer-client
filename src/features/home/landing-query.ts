import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

export const LANDING_STALE_MS = 60_000;

const landingRequestInit: RequestInit = {
  next: { revalidate: 60 },
};

export const landingGet = <U>(path: string) => {
  if (!API_URL) return Promise.resolve(null);
  return apiRequest<undefined, U>(
    `${API_URL}${path}`,
    "GET",
    undefined,
    undefined,
    landingRequestInit,
  );
};

type LandingCacheBase = {
  staleTime: number;
  gcTime: number;
  refetchOnWindowFocus: false;
};

type LandingCacheWithInitial<T> = LandingCacheBase & {
  initialData: T;
  /** Treat SSR/bootstrap seed as fresh so hydrate does not refetch immediately. */
  initialDataUpdatedAt: number;
};

export function withLandingCache(): LandingCacheBase;
export function withLandingCache<T>(initialData: T): LandingCacheWithInitial<T>;
export function withLandingCache<T>(
  initialData?: T,
): LandingCacheBase | LandingCacheWithInitial<T> {
  if (initialData === undefined) {
    return {
      staleTime: LANDING_STALE_MS,
      gcTime: 10 * 60_000,
      refetchOnWindowFocus: false,
    };
  }

  return {
    staleTime: LANDING_STALE_MS,
    gcTime: 10 * 60_000,
    refetchOnWindowFocus: false,
    initialData,
    initialDataUpdatedAt: Date.now(),
  };
}

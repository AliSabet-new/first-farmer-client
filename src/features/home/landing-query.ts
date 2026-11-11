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

export const withLandingCache = <T>(initialData?: T) => ({
  staleTime: LANDING_STALE_MS,
  gcTime: 10 * 60_000,
  refetchOnWindowFocus: false as const,
  ...(initialData !== undefined ? { initialData } : {}),
});

import type { QueryClient } from "@tanstack/react-query";

import { api, NetworkError } from "@/lib/api-client";

import type { ProfileApiResponse, UserProfile } from "@/features/profile/api/profile.types";

export const PROFILE_QUERY_KEY = ["profile"] as const;

export async function fetchUserProfile(): Promise<UserProfile> {
  const response = await api.get<ProfileApiResponse>("/users/profile");
  return response.data as UserProfile;
}

export const profileQueryOptions = {
  queryKey: PROFILE_QUERY_KEY,
  queryFn: fetchUserProfile,
  staleTime: 60_000,
  retry: (failureCount: number, error: unknown) => {
    if (error instanceof NetworkError) return failureCount < 2;
    if (typeof navigator !== "undefined" && !navigator.onLine) return false;
    return failureCount < 2;
  },
  retryDelay: (attempt: number) => 250 * (attempt + 1),
} as const;

/** Best-effort profile warm-up; never throws. Optional cap avoids blocking login navigation. */
export async function prefetchProfile(
  queryClient: QueryClient,
  options?: { maxWaitMs?: number },
): Promise<void> {
  const fetchProfile = queryClient
    .fetchQuery(profileQueryOptions)
    .then(() => undefined)
    .catch(() => undefined);

  if (!options?.maxWaitMs) {
    await fetchProfile;
    return;
  }

  await Promise.race([
    fetchProfile,
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, options.maxWaitMs);
    }),
  ]);
}

import { useQuery } from "@tanstack/react-query";

import { useIsClient } from "@/lib/use-is-client";
import { useSession } from "@/providers/session-provider";
import {
  profileQueryOptions,
} from "@/features/profile/api/profile-query";

import type {
  ProfileBadgesApiResponse,
} from "@/features/profile/api/profile.types";
import type { ApiResponse } from "@/features/businesses/types";
import { api } from "@/lib/api-client";

export { PROFILE_QUERY_KEY, prefetchProfile, profileQueryOptions } from "@/features/profile/api/profile-query";

export const useProfile = () => {
  const { hasSession } = useSession();
  const isClient = useIsClient();

  return useQuery({
    ...profileQueryOptions,
    enabled: hasSession && isClient,
  });
};

export const useProfileBadges = () => {
  const { hasSession } = useSession();
  const isClient = useIsClient();

  return useQuery({
    queryKey: ["profile", "badges"],
    queryFn: async () => {
      const [notifications, messages, inquiries] = await Promise.all([
        api.get<ProfileBadgesApiResponse>("/notifications/unread-count"),
        api.get<ProfileBadgesApiResponse>("/conversations/mine/unread-count"),
        api.get<
          ApiResponse<{ buyerUnread: number; supplierUnread: number; unread: number }>
        >("/product-supply/price-inquiries/unread-count"),
      ]);

      return {
        notifications: Number(notifications.data?.unread ?? 0),
        messages:
          Number(messages.data?.unread ?? 0) + Number(inquiries.data?.buyerUnread ?? 0),
      };
    },
    enabled: hasSession && isClient,
    staleTime: 30_000,
  });
};

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { useIsClient } from "@/lib/use-is-client";
import { useSession } from "@/providers/session-provider";

import type {
  ProfileApiResponse,
  ProfileBadgesApiResponse,
  UserProfile,
} from "@/features/profile/api/profile.types";
import type { ApiResponse } from "@/features/businesses/types";

export const useProfile = () => {
  const { hasSession } = useSession();
  const isClient = useIsClient();

  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const response = await api.get<ProfileApiResponse>("/users/profile");
      return response.data as UserProfile;
    },
    enabled: hasSession && isClient,
    staleTime: 60_000,
    // Brief delay + one more attempt helps when access just rotated via Set-Cookie.
    retry: 2,
    retryDelay: (attempt) => 250 * (attempt + 1),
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

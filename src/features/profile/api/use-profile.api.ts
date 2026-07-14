import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";

import type {
  ProfileApiResponse,
  ProfileBadgesApiResponse,
  UserProfile,
} from "@/features/profile/api/profile.types";

export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const response = await api.get<ProfileApiResponse>("/users/profile");
      return response.data as UserProfile;
    },
    staleTime: 60_000,
    // Brief delay + one more attempt helps when access just rotated via Set-Cookie.
    retry: 2,
    retryDelay: (attempt) => 250 * (attempt + 1),
  });
};

export const useProfileBadges = () => {
  return useQuery({
    queryKey: ["profile", "badges"],
    queryFn: async () => {
      const [notifications, messages] = await Promise.all([
        api.get<ProfileBadgesApiResponse>("/notifications/unread-count"),
        api.get<ProfileBadgesApiResponse>("/conversations/mine/unread-count"),
      ]);

      return {
        notifications: Number(notifications.data?.unread ?? 0),
        messages: Number(messages.data?.unread ?? 0),
      };
    },
    staleTime: 30_000,
  });
};

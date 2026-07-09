"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";

import type {
  NotificationListApiResponse,
  NotificationUnreadCountResponse,
} from "@/features/notifications/api/notifications.types";

const PAGE_LIMIT = 20;

export const useNotifications = () => {
  const query = useInfiniteQuery({
    queryKey: ["notifications", "list"],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await api.get<NotificationListApiResponse>("/notifications", {
        params: { page: pageParam, limit: PAGE_LIMIT },
      });

      return {
        items: response.data?.data ?? [],
        hasNextPage: response.data?.pagination?.hasNextPage ?? false,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNextPage ? lastPageParam + 1 : undefined,
    staleTime: 15_000,
  });

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    ...query,
    items,
    isInitialLoading: query.isLoading && !query.data,
    isEmpty: !query.isLoading && items.length === 0,
    canLoadMore: Boolean(query.hasNextPage && !query.isFetchingNextPage),
  };
};

export const useUnreadNotificationsCount = () => {
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;

  return useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      const response = await api.get<NotificationUnreadCountResponse>("/notifications/unread-count");
      return Number(response.data?.unread ?? 0);
    },
    enabled: Boolean(token),
    staleTime: 15_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["profile", "badges"] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.patch("/notifications/read-all"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["profile", "badges"] });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete(`/notifications/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["profile", "badges"] });
    },
  });
};

export const useBulkDeleteNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: { readOnly?: boolean; ids?: number[] }) =>
      api.post<{ status: string; data?: { deleted?: number } }, typeof body>("/notifications/bulk-delete", {
        body: { readOnly: body.readOnly ?? true, ids: body.ids },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["profile", "badges"] });
    },
  });
};

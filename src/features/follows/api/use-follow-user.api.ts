"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  checkFollowing,
  followUser,
  unfollowUser,
} from "@/features/follows/api/follows.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ApiError } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

export const followStatusQueryKey = (userId: number) => ["follows", "status", userId] as const;

const redirectToSignIn = (backlink: string) => {
  window.location.href = `/auth/signin?backlink=${encodeURIComponent(backlink)}`;
};

export const useFollowUser = (userId: number, backlink: string, initialFollowing?: boolean) => {
  const queryClient = useQueryClient();
  const queryKey = followStatusQueryKey(userId);
  const { data: profile } = useProfile();
  const { hasSession } = useSession();
  const isAuthenticated = hasSession;
  const isSelf = Boolean(profile?.id && profile.id === userId);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await checkFollowing([userId]);
      return response.data.followingByUserId[String(userId)] ?? false;
    },
    enabled: isAuthenticated && !isSelf && userId > 0,
    initialData: initialFollowing,
    staleTime: 30_000,
  });

  const mutation = useMutation({
    mutationFn: async (shouldFollow: boolean) => {
      if (shouldFollow) {
        await followUser(userId);
        return true;
      }
      await unfollowUser(userId);
      return false;
    },
    onMutate: async (shouldFollow) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<boolean>(queryKey);
      queryClient.setQueryData(queryKey, shouldFollow);
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      if (error instanceof ApiError && error.status === 401) {
        toast.error("نشست شما منقضی شده؛ لطفاً دوباره وارد شوید");
        // Soft-fail: only leave after refresh already failed inside api-client.
        redirectToSignIn(backlink);
        return;
      }
      toast.error("انجام نشد، دوباره تلاش کنید");
    },
    onSuccess: (following) => {
      toast.success(following ? "دنبال شد" : "دیگر دنبال نمی‌شود");
      void queryClient.invalidateQueries({ queryKey: ["follows"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
      void queryClient.invalidateQueries({ queryKey: ["users", "public", userId] });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const toggle = () => {
    if (isSelf) return;
    if (!isAuthenticated) {
      redirectToSignIn(backlink);
      return;
    }
    const currentlyFollowing = queryClient.getQueryData<boolean>(queryKey) ?? query.data ?? false;
    mutation.mutate(!currentlyFollowing);
  };

  return {
    isFollowing: query.data ?? initialFollowing ?? false,
    isLoading: query.isLoading,
    isPending: mutation.isPending,
    isSelf,
    isAuthenticated,
    toggle,
  };
};

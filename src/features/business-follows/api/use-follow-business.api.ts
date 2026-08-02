"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  checkBusinessFollowing,
  followBusiness,
  unfollowBusiness,
} from "@/features/business-follows/api/business-follows.api";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ApiError } from "@/lib/api-client";
import { useSession } from "@/providers/session-provider";

export const businessFollowStatusQueryKey = (businessId: number) =>
  ["business-follows", "status", businessId] as const;

const redirectToSignIn = (backlink: string) => {
  window.location.href = `/auth/signin?backlink=${encodeURIComponent(backlink)}`;
};

export const useFollowBusiness = (
  businessId: number,
  options?: {
    backlink?: string;
    ownerUserId?: number | null;
    initialFollowing?: boolean;
  },
) => {
  const queryClient = useQueryClient();
  const queryKey = businessFollowStatusQueryKey(businessId);
  const { data: profile } = useProfile();
  const { hasSession } = useSession();
  const isAuthenticated = hasSession;
  const isOwner = Boolean(
    profile?.id && options?.ownerUserId != null && profile.id === options.ownerUserId,
  );
  const backlink = options?.backlink ?? "/suppliers";

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await checkBusinessFollowing([businessId]);
      return response.data.followingByBusinessId[String(businessId)] ?? false;
    },
    enabled: isAuthenticated && !isOwner && businessId > 0,
    initialData: options?.initialFollowing,
    staleTime: 30_000,
  });

  const mutation = useMutation({
    mutationFn: async (shouldFollow: boolean) => {
      if (shouldFollow) {
        await followBusiness(businessId);
        return true;
      }
      await unfollowBusiness(businessId);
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
        redirectToSignIn(backlink);
        return;
      }
      toast.error("انجام نشد، دوباره تلاش کنید");
    },
    onSuccess: (following) => {
      toast.success(following ? "کسب و کار دنبال شد" : "دیگر دنبال نمی‌شود");
      void queryClient.invalidateQueries({ queryKey: ["business-follows"] });
      void queryClient.invalidateQueries({ queryKey: ["business"] });
      void queryClient.invalidateQueries({ queryKey: ["businesses"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
      void queryClient.invalidateQueries({ queryKey: ["users", "public"] });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const toggle = () => {
    if (isOwner) return;
    if (!isAuthenticated) {
      redirectToSignIn(backlink);
      return;
    }
    const currentlyFollowing =
      queryClient.getQueryData<boolean>(queryKey) ?? query.data ?? false;
    mutation.mutate(!currentlyFollowing);
  };

  return {
    isFollowing: query.data ?? options?.initialFollowing ?? false,
    isLoading: query.isLoading,
    isPending: mutation.isPending,
    isOwner,
    isAuthenticated,
    toggle,
  };
};

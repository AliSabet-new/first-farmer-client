import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  checkSavedItems,
  saveItem,
  unsaveItem,
} from "@/features/saved-items/api/saved-items.api";
import type { SaveEntityType } from "@/features/saved-items/api/saved-items.types";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { ApiError } from "@/lib/api-client";

export const savedItemQueryKey = (entityType: SaveEntityType, entityId: number) =>
  ["saves", entityType, entityId] as const;

const redirectToSignIn = (detailPath: string) => {
  window.location.href = `/auth/signin?backlink=${encodeURIComponent(detailPath)}`;
};

export const useSavedItem = (
  entityType: SaveEntityType,
  entityId: number,
  detailPath: string,
) => {
  const queryClient = useQueryClient();
  const queryKey = savedItemQueryKey(entityType, entityId);

  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const isAuthenticated = Boolean(profile?.id);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await checkSavedItems(entityType, [entityId]);
      return response.data.savedByEntityId[String(entityId)] ?? false;
    },
    enabled: isAuthenticated && entityId > 0,
    staleTime: 30_000,
  });

  const mutation = useMutation({
    mutationFn: async (shouldSave: boolean) => {
      if (shouldSave) {
        await saveItem({ entityType, entityId });
        return true;
      }

      await unsaveItem({ entityType, entityId });
      return false;
    },
    onMutate: async (shouldSave) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<boolean>(queryKey);
      queryClient.setQueryData(queryKey, shouldSave);
      return { previous };
    },
    onError: (error, _shouldSave, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }

      if (error instanceof ApiError && error.status === 401) {
        toast.error("نشست شما منقضی شده؛ لطفاً دوباره وارد شوید");
        redirectToSignIn(detailPath);
        return;
      }

      toast.error("انجام نشد، دوباره تلاش کنید");
    },
    onSuccess: (saved) => {
      toast.success(saved ? "به ذخیره‌ها اضافه شد" : "از ذخیره‌ها حذف شد");
      void queryClient.invalidateQueries({ queryKey: ["profile", "badges"] });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const toggle = () => {
    // Guest (profile resolved and empty) → send to sign-in. While the profile is
    // still loading we optimistically attempt; a 401 from the server redirects.
    if (!isAuthenticated && !isProfileLoading) {
      redirectToSignIn(detailPath);
      return;
    }

    const currentlySaved = queryClient.getQueryData<boolean>(queryKey) ?? query.data ?? false;
    mutation.mutate(!currentlySaved);
  };

  return {
    isSaved: query.data ?? false,
    isLoading: query.isLoading,
    isPending: mutation.isPending,
    toggle,
  };
};

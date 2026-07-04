import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  checkSavedItems,
  saveItem,
  unsaveItem,
} from "@/features/saved-items/api/saved-items.api";
import type { SaveEntityType } from "@/features/saved-items/api/saved-items.types";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { getAuthToken } from "@/lib/auth-token";

export const savedItemQueryKey = (entityType: SaveEntityType, entityId: number) =>
  ["saves", entityType, entityId] as const;

export const useSavedItem = (
  entityType: SaveEntityType,
  entityId: number,
  detailPath: string,
) => {
  const hasMounted = useHasMounted();
  const token = hasMounted ? getAuthToken() : undefined;
  const queryClient = useQueryClient();
  const queryKey = savedItemQueryKey(entityType, entityId);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await checkSavedItems(token!, entityType, [entityId]);
      return response.data.savedByEntityId[String(entityId)] ?? false;
    },
    enabled: Boolean(token && entityId > 0),
  });

  const mutation = useMutation({
    mutationFn: async (shouldSave: boolean) => {
      if (!token) throw new Error("LOGIN_REQUIRED");

      if (shouldSave) {
        await saveItem(token, { entityType, entityId });
        return true;
      }

      await unsaveItem(token, { entityType, entityId });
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

      if (error instanceof Error && error.message === "LOGIN_REQUIRED") {
        window.location.href = `/auth/signin?backlink=${encodeURIComponent(detailPath)}`;
      }
    },
    onSuccess: (saved) => {
      toast.success(saved ? "به ذخیره‌ها اضافه شد" : "از ذخیره‌ها حذف شد");
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const toggle = () => {
    if (!token) {
      window.location.href = `/auth/signin?backlink=${encodeURIComponent(detailPath)}`;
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

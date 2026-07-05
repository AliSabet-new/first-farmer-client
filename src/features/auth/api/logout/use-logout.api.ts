import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api, setSuppressAuthRefresh } from "@/lib/api-client";
import { navigateAfterAuth } from "@/lib/auth-navigation";
import { useOtpSessionStore } from "@/store/otp-session.store";

import type { LogoutResponse } from "@/features/auth/api/logout/use-logout.types";

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation<LogoutResponse, Error, void>({
    mutationFn: async () => api.post<LogoutResponse>("/auth/logout", { body: {} }),
    onSuccess: (data) => {
      if (data.status === "success") {
        toast.success(data.message);
        useOtpSessionStore.getState().clearAuthSession();
        setSuppressAuthRefresh(true);
        queryClient.removeQueries({ queryKey: ["profile"] });
        window.dispatchEvent(new Event("auth:logout"));
        navigateAfterAuth("/");
        return;
      }
      toast.error(data.message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

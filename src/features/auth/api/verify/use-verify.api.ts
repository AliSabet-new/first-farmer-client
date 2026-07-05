import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api, setSuppressAuthRefresh } from "@/lib/api-client";
import {
  navigateAfterAuth,
  normalizeServerRedirect,
} from "@/lib/auth-navigation";
import { useOtpSessionStore } from "@/store/otp-session.store";
import { sanitizeReturnPath } from "@/lib/auth-intent.utils";
import { useAuthIntent } from "@/features/auth/api/login/use-login.util";

import type { VerifyRequest, VerifyResponse } from "@/features/auth/api/verify/use-verify.types";

export const useVerify = () => {
  const queryClient = useQueryClient();
  const { authIntent } = useAuthIntent();

  return useMutation<VerifyResponse, Error, VerifyRequest>({
    mutationFn: async (data) => {
      return api.post<VerifyResponse, VerifyRequest>("/auth/otp-verify", {
        body: data,
      });
    },
    onSuccess: (data) => {
      if (data.status === "success") {
        toast.success(data.message);
        setSuppressAuthRefresh(false);

        window.dispatchEvent(new Event("auth:success"));
        void queryClient.invalidateQueries({ queryKey: ["profile"] });

        useOtpSessionStore.getState().clearAuthSession();

        const redirectTarget =
          sanitizeReturnPath(data.data?.intent) ??
          authIntent ??
          normalizeServerRedirect(data.data?.intent);

        navigateAfterAuth(redirectTarget);
      } else {
        toast.error(data.message);
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api, setSuppressAuthRefresh } from "@/lib/api-client";
import { navigateAfterAuth } from "@/lib/auth-navigation";
import { prefetchProfile } from "@/features/profile/api/use-profile.api";
import { useOtpSessionStore } from "@/store/otp-session.store";
import {
  AUTH_BACKLINK_PARAM,
  AUTH_INTENT_PARAM,
  sanitizeReturnPath,
} from "@/lib/auth-intent.utils";
import { useAuthIntent } from "@/features/auth/api/login/use-login.util";
import { clearStoredReferralCode } from "@/features/referral/api/use-referral.api";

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
    onSuccess: async (data) => {
      if (data.status === "success") {
        toast.success(data.message);
        setSuppressAuthRefresh(false);
        clearStoredReferralCode();

        window.dispatchEvent(new Event("auth:success"));
        useOtpSessionStore.getState().clearAuthSession();

        await prefetchProfile(queryClient, { maxWaitMs: 3_000 });

        const redirectTarget =
          sanitizeReturnPath(data.data?.intent) ??
          authIntent ??
          (typeof window === "undefined"
            ? null
            : sanitizeReturnPath(
                new URLSearchParams(window.location.search).get(AUTH_BACKLINK_PARAM) ??
                  new URLSearchParams(window.location.search).get(AUTH_INTENT_PARAM),
              )) ??
          "/";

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

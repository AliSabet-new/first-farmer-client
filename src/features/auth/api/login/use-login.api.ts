import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

import { useAuthIntent } from "@/features/auth/api/login/use-login.util";
import { useOtpSessionStore } from "@/store/otp-session.store";
import { api } from "@/lib/api-client";
import { withReturnQuery } from "@/lib/auth-intent.utils";
import { peekStoredReferralCode, storeReferralCode } from "@/features/referral/api/use-referral.api";

import type { LoginRequest, LoginResponse } from "@/features/auth/api/login/use-login.types";

export const useLogin = () => {
  const router = useRouter();
  const { setOtpSession } = useOtpSessionStore();
  const { authIntent } = useAuthIntent();

  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: async (data) => {
      const fromBody = data.meta?.referralCode?.trim().toUpperCase();
      const referralCode = fromBody || peekStoredReferralCode() || undefined;
      if (referralCode) storeReferralCode(referralCode);
      const meta = referralCode
        ? { ...(data.meta ?? {}), referralCode }
        : data.meta;
      return api.post<LoginResponse, LoginRequest>("/auth/otp-login", {
        body: { ...data, intent: authIntent ?? undefined, meta },
      });
    },
    onSuccess: (data) => {
      if (data.status === "success") {
        setOtpSession(data.data?.token ?? "");
        toast.success(data.message);
        router.push(withReturnQuery("/auth/verify", authIntent));
      } else {
        toast.error(data.message);
      }
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

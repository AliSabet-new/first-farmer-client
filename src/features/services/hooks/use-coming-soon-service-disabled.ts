"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useProfile } from "@/features/profile/api/use-profile.api";
import { isAdminRole } from "@/features/profile/profile.utils";
import { isComingSoonService } from "@/features/services/services.config";
import { useSession } from "@/providers/session-provider";

/** Coming-soon services are disabled for normal users; admins can still open them. */
export const useComingSoonServiceDisabled = () => {
  const { hasSession } = useSession();
  const { data: profile } = useProfile();
  const isAdmin = hasSession && isAdminRole(profile?.role);

  const resolveDisabled = useCallback(
    (disabled?: boolean) => Boolean(disabled && !isAdmin),
    [isAdmin],
  );

  return { isAdmin, resolveDisabled };
};

/** Redirect non-admins away from coming-soon routes (e.g. direct URL entry). */
export const useComingSoonRouteGuard = (href: string, redirectTo = "/") => {
  const router = useRouter();
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const blocked = resolveDisabled(isComingSoonService(href));

  useEffect(() => {
    if (blocked) {
      router.replace(redirectTo);
    }
  }, [blocked, redirectTo, router]);

  return blocked;
};

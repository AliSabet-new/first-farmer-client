"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useProfile } from "@/features/profile/api/use-profile.api";
import { isAdminRole } from "@/features/profile/profile.utils";
import { isComingSoonService } from "@/features/services/services.config";
import { useIsClient } from "@/lib/use-is-client";
import { useSession } from "@/providers/session-provider";

/** Coming-soon services are disabled for normal users; admins can still open them. */
export const useComingSoonServiceDisabled = () => {
  const { hasSession } = useSession();
  const isClient = useIsClient();
  const { data: profile, isLoading, isFetched, fetchStatus } = useProfile();
  const isAdmin = hasSession && isAdminRole(profile?.role);
  /** Session says logged in, but role is not known yet — do not redirect/decide. */
  const rolePending =
    hasSession && (!isClient || isLoading || fetchStatus === "fetching" || !isFetched);

  const resolveDisabled = useCallback(
    (disabled?: boolean) => {
      if (!disabled) return false;
      // Keep coming-soon locked until role resolves (avoids a brief unlock flash).
      if (rolePending) return true;
      return !isAdmin;
    },
    [isAdmin, rolePending],
  );

  return { isAdmin, resolveDisabled, rolePending };
};

/** Redirect non-admins away from coming-soon routes (e.g. direct URL entry). */
export const useComingSoonRouteGuard = (href: string, redirectTo = "/") => {
  const router = useRouter();
  const { isAdmin, rolePending } = useComingSoonServiceDisabled();
  const isComingSoon = isComingSoonService(href);
  const blocked = isComingSoon && !rolePending && !isAdmin;
  const pending = isComingSoon && rolePending;

  useEffect(() => {
    if (!blocked) return;
    router.replace(redirectTo);
  }, [blocked, redirectTo, router]);

  // Callers treat this as "don't render page yet" — covers pending + hard block.
  return blocked || pending;
};

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { isAdminRole } from "@/features/profile/profile.utils";
import { useIsClient } from "@/lib/use-is-client";
import { useSession } from "@/providers/session-provider";

export const AdminGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const isClient = useIsClient();
  const { hasSession } = useSession();
  const { data: profile, isLoading, isError, isFetched, fetchStatus } = useProfile();

  const waitingForProfile =
    hasSession && (!isClient || isLoading || fetchStatus === "fetching" || !isFetched);
  const isAdmin = Boolean(profile && isAdminRole(profile.role));
  const shouldKick = isClient && !waitingForProfile && (!hasSession || isError || !isAdmin);

  useEffect(() => {
    if (!shouldKick) return;
    router.replace("/");
  }, [router, shouldKick]);

  if (!isAdmin) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  return <>{children}</>;
};

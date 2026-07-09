"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { useProfile } from "@/features/profile/api/use-profile.api";
import { isAdminRole } from "@/features/profile/profile.utils";

export const AdminGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { data: profile, isLoading, isError } = useProfile();

  useEffect(() => {
    if (isLoading) return;
    if (isError || !isAdminRole(profile?.role)) {
      router.replace("/");
    }
  }, [isError, isLoading, profile?.role, router]);

  if (isLoading || !profile || !isAdminRole(profile.role)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  return <>{children}</>;
};

"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";

import { DashboardLayout } from "@/components/dashboard";
import {
  adminSidebarConfig,
  filterAdminSidebarForRole,
} from "@/features/admin/config/sidebar.config";
import {
  canAccessAdminPath,
  firstAllowedAdminPath,
} from "@/features/admin/config/admin-permissions";
import { useProfile } from "@/features/profile/api/use-profile.api";

export const AdminShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const { data: profile } = useProfile();
  const role = profile?.role;
  const permissions = profile?.permissions;

  const sidebarConfig = useMemo(
    () => filterAdminSidebarForRole(adminSidebarConfig, role, permissions),
    [role, permissions],
  );

  useEffect(() => {
    if (!role) return;
    if (canAccessAdminPath(pathname, role, permissions)) return;
    router.replace(firstAllowedAdminPath(role, permissions));
  }, [pathname, role, permissions, router]);

  return <DashboardLayout sidebarConfig={sidebarConfig}>{children}</DashboardLayout>;
};

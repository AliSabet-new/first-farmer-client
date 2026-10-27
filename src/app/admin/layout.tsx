import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardLayout } from "@/components/dashboard";
import { AdminGuard, adminSidebarConfig } from "@/features/admin";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...noIndexMetadata,
  title: "پنل مدیریت",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <DashboardLayout sidebarConfig={adminSidebarConfig}>
        <Suspense fallback={null}>{children}</Suspense>
      </DashboardLayout>
    </AdminGuard>
  );
}


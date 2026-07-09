import { Suspense } from "react";

import { DashboardLayout } from "@/components/dashboard";
import { AdminGuard, adminSidebarConfig } from "@/features/admin";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <DashboardLayout sidebarConfig={adminSidebarConfig}>
        <Suspense fallback={null}>{children}</Suspense>
      </DashboardLayout>
    </AdminGuard>
  );
}

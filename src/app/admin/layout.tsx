import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminGuard, AdminShell } from "@/features/admin";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...noIndexMetadata,
  title: "پنل مدیریت",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <AdminShell>
        <Suspense fallback={null}>{children}</Suspense>
      </AdminShell>
    </AdminGuard>
  );
}

import type { Metadata } from "next";

import { AuthLayoutView } from "@/app/auth/auth-layout.view";
import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...noIndexMetadata,
  title: "ورود",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayoutView>{children}</AuthLayoutView>;
}

import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...noIndexMetadata,
  title: "پنل من",
};

export default function MeLayout({ children }: { children: React.ReactNode }) {
  return children;
}

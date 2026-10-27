import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...noIndexMetadata,
  title: "پروفایل",
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}

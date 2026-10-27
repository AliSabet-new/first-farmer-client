import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = {
  ...noIndexMetadata,
  title: "پیام‌ها",
};

export default function ChatsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

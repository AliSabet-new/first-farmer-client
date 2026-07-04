import { AdsLayoutShell } from "@/app/ads/ads-layout-shell";

export default function AdsLayout({ children }: { children: React.ReactNode }) {
  return <AdsLayoutShell>{children}</AdsLayoutShell>;
}

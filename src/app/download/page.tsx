import { DownloadPageView } from "@/features/download/download-page.view";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "دانلود اپلیکیشن",
  description: "دانلود نسخه اندروید اول‌کشاورز و دسترسی سریع به بازار تخصصی کشاورزی ایران.",
  path: "/download",
});

export default function DownloadPage() {
  return <DownloadPageView />;
}

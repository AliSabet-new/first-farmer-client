import { Suspense } from "react";

import { ServiceProvidersHubPageView } from "@/features/service-providers";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "خدمات‌دهندگان کشاورزی",
  description:
    "پهپاد، کمباین، آزمایشگاه و سایر خدمات کشاورزی — پیدا کردن خدمات‌دهنده نزدیک شما در اول‌کشاورز.",
  path: "/service-providers",
});

export default function ServiceProvidersHubPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProvidersHubPageView />
    </Suspense>
  );
}

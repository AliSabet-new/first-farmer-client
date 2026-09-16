import { redirect } from "next/navigation";

import { profileServiceRequestsPath } from "@/features/marketplace/marketplace-urls.utils";

/** Legacy detail deep-link → service requests list (detail lives under /services/jobs). */
export default function ProfileServiceRequestDetailRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  void params;
  redirect(profileServiceRequestsPath());
}

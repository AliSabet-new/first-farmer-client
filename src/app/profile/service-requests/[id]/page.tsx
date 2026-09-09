import { redirect } from "next/navigation";

import { profileRequestsPath } from "@/features/marketplace/marketplace-urls.utils";
import { serviceJobDetailPath } from "@/features/service-providers/service-providers.routes";

type PageProps = {
  params: Promise<{ id?: string }>;
};

/** Legacy notification deep-link → job detail when id is numeric. */
export default async function ProfileServiceRequestDetailRedirectPage({
  params,
}: PageProps) {
  const { id } = await params;
  const numeric = Number(id);
  if (Number.isInteger(numeric) && numeric > 0) {
    redirect(serviceJobDetailPath(numeric));
  }
  redirect(profileRequestsPath({ domain: "service" }));
}

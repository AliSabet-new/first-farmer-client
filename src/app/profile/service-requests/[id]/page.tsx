import { redirect } from "next/navigation";

import { serviceJobsPath } from "@/features/service-providers/service-providers.routes";

type PageProps = {
  params: Promise<{ id?: string }>;
};

/**
 * Legacy notification deep-link used publicId.
 * Jobs detail uses numeric id — land on inbox; user can open the matching job.
 */
export default async function ProfileServiceRequestDetailRedirectPage({
  params,
}: PageProps) {
  await params;
  redirect(serviceJobsPath("mine"));
}
